#!/usr/bin/env python3
"""Import the public Painiliitto EventON calendar; Python 3.9+, stdlib only.

The source's month navigation is a public POST to admin-ajax.php, not its
similarly named GET endpoint (which returns year 0). EventON microdata dates
are inclusive. Do not use the annual tables: they can lag behind event cards,
and unpublished annual URLs can redirect to an old year. No source HTML runs.
A failed/partial/empty or structurally changed scan never replaces accepted data.
"""
import argparse
import datetime as dt
import json
import re
import sys
import time
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlencode, urljoin, urlsplit, urlunsplit
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from zoneinfo import ZoneInfo
from source_http import open_source as checked_open

def urlopen(request,timeout=35):return checked_open(request,{'painiliitto.fi','www.painiliitto.fi'},timeout)

SOURCE = 'https://www.painiliitto.fi/tapahtumia/'
ENDPOINT = 'https://www.painiliitto.fi/wp-admin/admin-ajax.php'
ROOT = Path(__file__).resolve().parent.parent
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}


class Node:
    def __init__(self, tag='', attrs=()):
        self.tag, self.attrs, self.children = tag, dict(attrs), []
    def walk(self):
        yield self
        for child in self.children:
            if isinstance(child, Node):
                yield from child.walk()
    def has(self, cls):
        return cls in self.attrs.get('class', '').split()
    def text(self):
        if self.tag in {'script', 'style', 'iframe'}:
            return ''
        return ' '.join(c.text() if isinstance(c, Node) else c for c in self.children)


class Tree(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.root = Node()
        self.stack = [self.root]
        self.feed(html)
    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs)
        self.stack[-1].children.append(n)
        if tag not in VOID:
            self.stack.append(n)
    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)
    def handle_endtag(self, tag):
        for i in range(len(self.stack)-1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                break
    def handle_data(self, data):
        self.stack[-1].children.append(data)


def clean(text):
    return re.sub(r'\s+', ' ', text).strip()


def safe_url(value, base=SOURCE):
    value = value.strip()
    if not value or any(ord(c) < 32 for c in value):
        return ''
    p = urlsplit(urljoin(base, value))
    if p.scheme not in {'http', 'https'} or not p.hostname or p.username or p.password:
        return ''
    # The publisher links to HTTP results services too; retain those as published.
    if p.hostname in {'painiliitto.fi', 'www.painiliitto.fi'}:
        p = p._replace(scheme='https')
    return urlunsplit(p)


def classify(title):
    t = title.casefold()
    tags = []
    for pattern, label in [(r'\bu15\b', 'U15'), (r'\bu17\b', 'U17'), (r'\bu20\b', 'U20'), (r'\bu23\b', 'U23'),
                           (r'naist|naiset|naispaini|\bu20\s+n\b', 'Naiset'),
                           (r'tyt|\bt\s*\+\s*p\b', 'Tytöt'), (r'poik|\bt\s*\+\s*p\b', 'Pojat'),
                           (r'miest|miehet|\bu20\s+m\b', 'Miehet'),
                           (r'\bkr\b|kreikkalais', 'Kreikkalais-roomalainen'), (r'\bvp\b|vapaa|freestyle', 'Vapaapaini')]:
        if re.search(pattern, t):
            tags.append(label)
    if 'leiri' in t or 'camp' in t:
        if re.search(r'naist|naiset|naispaini|women', t): cat = 'women-camp'
        elif re.search(r'tyt|girls', t): cat = 'girls-camp'
        elif re.search(r'poik|boys', t): cat = 'boys-camp'
        elif re.search(r'yläkoulu|nuor|\bu(?:15|17|20)\b|\d+\s*[–-]\s*\d+\s*-?vuot', t): cat = 'youth-camp'
        else: cat = 'camp'
    elif re.search(r'kurssi|koulutus|valmentajapäiv|tuomaripäiv', t): cat = 'course'
    elif re.search(r'kokous|seminaari|seurainfo', t): cat = 'meeting'
    elif re.search(r'\bsm[ -]', t): cat = 'sm'
    elif re.search(r'\bpm[ -]', t): cat = 'pm'
    elif re.search(r'\bem[ -]', t): cat = 'em'
    elif re.search(r'\b(?:vmm|mm)[ -]', t): cat = 'mm'
    elif 'cup' in t: cat = 'cup'
    elif re.search(r'\bkll\b', t): cat = 'kll'
    elif re.search(r'(?:alue|piirin)\s*mestaruus', t): cat = 'regional'
    elif re.search(r'\bopen\b|\buww\b|\bkv\b|kansainväli|pohjoisma|nordic|european games|memorial.*(?:competition|tournament)|viron mestaruus', t): cat = 'international'
    elif re.search(r'naist|naiset|naispaini|tyt|women|girls', t): cat = 'women-competition'
    elif re.search(r'paini|kilpail|turnau|games|open|mestaruus|matsit|joukkuekisa|tournament|competition|viännöt|\buww\b', t): cat = 'competition'
    else: cat = 'other'
    return cat, tags


def source_date(value):
    # EventON emits 2026-11-1 rather than strict ISO on single-digit days.
    m = re.fullmatch(r'(\d{4})-(\d{1,2})-(\d{1,2})', value)
    if not m:
        raise ValueError('Missing or changed EventON date: ' + value)
    return dt.date(*map(int, m.groups())).isoformat()


def parse_events(html):
    events = []
    for n in Tree(html).root.walk():
        if not n.has('eventon_list_event') or not n.attrs.get('data-event_id'):
            continue
        nodes = list(n.walk())
        def prop(key):
            return next((x.attrs.get('content', x.attrs.get('href', clean(x.text()))) for x in nodes if x.attrs.get('itemprop') == key), '')
        title = clean(prop('name'))
        start, end = source_date(prop('startDate')), source_date(prop('endDate'))
        source = safe_url(prop('url'))
        if not title or not source or urlsplit(source).hostname not in {'www.painiliitto.fi', 'painiliitto.fi'} or end < start:
            raise ValueError('Incomplete event card')
        description = next((clean(x.text()) for x in nodes if x.has('eventon_desc_in')), clean(prop('description')))
        links = []
        for x in nodes:
            if not x.has('eventon_desc_in'):
                continue
            for a in x.walk():
                href = safe_url(a.attrs.get('href', ''), source) if a.tag == 'a' else ''
                if href and not any(link['href'] == href for link in links):
                    links.append({'label': clean(a.text()) or 'Lisätiedot', 'href': href})
        category, tags = classify(title)
        raw_status = (prop('eventStatus') + ' ' + n.attrs.get('class', '') + ' ' + title).casefold()
        status = 'cancelled' if re.search(r'cancel|peruttu', raw_status) else 'postponed' if re.search(r'postpon|siirretty|etsittävä uusi ajankohta', raw_status) else 'scheduled'
        events.append(dict(id='painiliitto-' + n.attrs['data-event_id'] + '-' + n.attrs.get('data-ri', '0r'),
                           title=title, start=start, end=end,
                           location=next((clean(x.text()) for x in nodes if x.has('evcal_event_subtitle')), ''),
                           category=category, tags=tags, description=description, sourceUrl=source, links=links, status=status))
    return events


def parse_month(payload, year, month):
    if not isinstance(payload, dict) or str(payload.get('year')) != str(year) or str(payload.get('month')) != str(month):
        raise ValueError('Calendar returned a different month/year')
    if payload.get('status') != 'GOOD' or not isinstance(payload.get('eventList'), list) or not isinstance(payload.get('content'), str):
        raise ValueError('Calendar response structure/status changed')
    events = parse_events(payload['content'])
    count = int(payload.get('total_events', -1))
    if len(events) != count or len(payload['eventList']) != count:
        raise ValueError('Incomplete calendar month / event count mismatch')
    if sorted(e['id'].split('-')[1] for e in events) != sorted(str(e.get('event_id')) for e in payload['eventList']):
        raise ValueError('Event list/card ID mismatch')
    if len({e['id'] for e in events}) != len(events):
        raise ValueError('Duplicate calendar card IDs')
    if not events and 'no_events' not in payload['content']:
        raise ValueError('Unrecognized empty calendar response')
    first = dt.date(year, month, 1).isoformat()
    last = (dt.date(year + month//12, month % 12 + 1, 1) - dt.timedelta(days=1)).isoformat()
    if any(e['start'] > last or e['end'] < first for e in events):
        raise ValueError('Events outside requested month')
    return events


def merge_events(old, new, complete, start=None, end=None):
    if not complete or not new:
        raise ValueError('Incomplete or empty scan; accepted calendar preserved')
    # A missing future event is not a confirmed cancellation. Preserve it with
    # an explicit removed status so it cannot be presented as still scheduled.
    new_ids = {e['id'] for e in new}
    result = {}
    today = dt.datetime.now(ZoneInfo("Europe/Helsinki")).date().isoformat()
    for event in old:
        event = dict(event)
        if (start and end and event['id'] not in new_ids and event['end'] >= max(start, today)
                and event['start'] <= end and event['status'] == 'scheduled'):
            event['status'] = 'removed'
        result[event['id']] = event
    for event in new:
        result[event['id']] = event
    return sorted(result.values(), key=lambda e: (e['start'], e['title'], e['id']))


def fetch_month(year, month, timeout):
    data = urlencode({'action':'the_ajax_hook', 'direction':'none', 'sort_by':'sort_date',
                      'evodata[cyear]':year, 'evodata[cmonth]':month,
                      'shortcode[hide_past]':'no', 'shortcode[show_limit]':'no'}).encode()
    request = Request(ENDPOINT, data=data, headers={'User-Agent':'PainijaCalendar/1.0 (+https://www.painiliitto.fi/tapahtumia/)', 'Accept':'application/json'})
    try:
        with urlopen(request, timeout=timeout) as response:
            if urlsplit(response.url).hostname not in {'www.painiliitto.fi', 'painiliitto.fi'}:
                raise ValueError('Unexpected source redirect')
            return json.loads(response.read(8_000_000).decode('utf-8'))
    except HTTPError as exc:
        if exc.code == 403:
            message = exc.read(2000).decode('utf-8', 'replace')
            if 'Imunify360' in message and 'whitelisted' in message:
                raise RuntimeError('Painiliiton Imunify360-bottisuoja esti automaattihaun. '
                                   'Painiliiton palveluntarjoajan on sallittava automaattihaun yhteys '
                                   'tai tarjottava virallinen koneluettava kalenterisyöte. '
                                   'Aiempi kalenteri säilytettiin; suojausta ei kierretä.') from exc
        raise


def write_json(path, data):
    temp = path.with_suffix(path.suffix + '.tmp')
    temp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    temp.replace(path)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--year', type=int, default=dt.datetime.now(ZoneInfo("Europe/Helsinki")).year, help='First year (also fetches the following year)')
    parser.add_argument('--output', type=Path, default=ROOT/'calendar-data.json')
    parser.add_argument('--report', type=Path, default=ROOT/'calendar-report.json')
    parser.add_argument('--timeout', type=float, default=35)
    parser.add_argument('--fixture-dir', type=Path, help='Read YYYY-MM.json responses instead of the network')
    args = parser.parse_args(argv)
    now = dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds').replace('+00:00', 'Z')
    old = json.loads(args.output.read_text(encoding='utf-8')) if args.output.exists() else {'events':[]}
    report = dict(version=1, checkedAt=now, attemptedAt=now, ok=False, events=len(old['events']), source=SOURCE, status='failed', complete=False, years=[args.year,args.year+1], months=[], errors=[], retainedCount=len(old['events']))
    found = {}
    try:
        for year in report['years']:
            for month in range(1, 13):
                if args.fixture_dir:
                    payload = json.loads((args.fixture_dir / ('%04d-%02d.json' % (year,month))).read_text(encoding='utf-8'))
                else:
                    payload = fetch_month(year, month, args.timeout)
                    time.sleep(0.15)
                events = parse_month(payload, year, month)
                for event in events:
                    if event['id'] in found and found[event['id']] != event:
                        raise ValueError('Conflicting copies of event ' + event['id'])
                    found[event['id']] = event
                report['months'].append(dict(year=year, month=month, count=len(events)))
        merged = merge_events(old['events'], list(found.values()), len(report['months']) == 24, '%04d-01-01' % args.year, '%04d-12-31' % (args.year+1))
        # An implausible source-wide collapse needs human review; partial months
        # with existing data are never silently interpreted as removed events.
        prior = [e for e in old['events'] if e['end'] >= '%04d-01-01' % args.year and e['start'] <= '%04d-12-31' % (args.year+1)]
        if len(prior) >= 10 and len(found) < len(prior)*0.5:
            raise ValueError('Source count dropped by more than half; accepted data preserved')
        coverage = dict(complete=True, start='%04d-01-01' % args.year, end='%04d-12-31' % (args.year+1), years=report['years'], months=24, monthResults=report['months'], fetchedCount=len(found), note='Kattavuus tarkoittaa onnistunutta lähdehakua. Painiliitto voi julkaista uusia tapahtumia myöhemmin. Vuositaulukoita ei käytetä; tapahtumakortit ovat ajantasaisempi lähde.')
        write_json(args.output, dict(version=1, updatedAt=now, source=SOURCE, events=merged, coverage=coverage))
        report.update(status='ok', ok=True, events=len(merged), complete=True, fetchedCount=len(found), publishedCount=len(merged))
    except Exception as exc:
        report['errors'].append(str(exc))
    write_json(args.report, report)
    print(json.dumps({k:v for k,v in report.items() if k!='months'}, ensure_ascii=False))
    return 0 if report['complete'] else 1


if __name__ == '__main__':
    sys.exit(main())
