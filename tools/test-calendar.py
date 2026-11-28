#!/usr/bin/env python3
"""Offline regression checks for the calendar source contract and safe publication."""
import copy
import datetime as dt
import importlib.util
import json
import io
from unittest.mock import patch
from pathlib import Path
import tempfile
import unittest

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('calendar_collector', HERE/'collect-calendar.py')
c = importlib.util.module_from_spec(spec)
spec.loader.exec_module(c)
FIXTURE = json.loads((HERE/'test-fixtures/calendar/2026-12.json').read_text(encoding='utf-8'))


class CalendarTests(unittest.TestCase):
    def test_real_publisher_cards(self):
        events = c.parse_month(FIXTURE, 2026, 12)
        self.assertEqual(len(events), 8)
        camp = next(e for e in events if e['id'].startswith('painiliitto-19485-'))
        self.assertEqual((camp['start'], camp['end']), ('2026-11-30', '2026-12-04'))
        self.assertTrue(camp['sourceUrl'].startswith('https://www.painiliitto.fi/events/'))
        self.assertTrue(any('kutsu' in link['label'].casefold() for link in camp['links']))
        self.assertNotIn('<', camp['description'])
        self.assertTrue(all(e['end'] >= e['start'] for e in events))
        self.assertEqual(next(e for e in events if e['title'] == 'Arvo Haavisto (UWW)')['category'], 'international')
        self.assertEqual(next(e for e in events if e['title'] == 'Helsinki Open')['category'], 'international')

    def test_inclusive_dates_and_year_boundary(self):
        html = '''<div class="eventon_list_event" data-event_id="55" data-ri="0r">
        <a itemprop="url" href="https://www.painiliitto.fi/events/test/"></a>
        <span itemprop="name">U15 SM-valmistava leiri</span>
        <meta itemprop="startDate" content="2026-12-30"><meta itemprop="endDate" content="2027-1-2">
        <meta itemprop="eventStatus" content="cancelled">
        <div class="eventon_desc_in"><script>alert(1)</script><p>Leiri <a href="/kutsu.pdf">Kutsu</a>
        <a href="javascript:alert(1)">Paha</a><a href="data:text/html,no">Paha</a></p></div></div>'''
        event, = c.parse_events(html)
        self.assertEqual((event['start'],event['end']), ('2026-12-30','2027-01-02'))
        self.assertEqual(event['category'], 'youth-camp')
        self.assertEqual(event['status'], 'cancelled')
        self.assertNotIn('alert', event['description'])
        self.assertEqual(event['links'], [{'label':'Kutsu','href':'https://www.painiliitto.fi/kutsu.pdf'}])
        for month, year in [(12,2026),(1,2027)]:
            payload = dict(status='GOOD',year=str(year),month=str(month),total_events='1',eventList=[{'event_id':55}],content=html)
            self.assertEqual(len(c.parse_month(payload,year,month)),1)

    def test_categories_and_parallel_tags(self):
        cases = {'SM-kisoihin valmistava leiri':'camp','Tyttöjen leiri':'girls-camp','Poikien leiri':'boys-camp',
                 'Naispainin (naiset, U20, U17) maajoukkueleiri ja U15 leiriryhmän leiri':'women-camp',
                 'Yläkoululeiri':'youth-camp','U17 t+p / U20 n / miesten SM-kilpailut, vp':'sm',
                 'Naisten painikilpailut':'women-competition','Seuravalmentajapäivät':'course',
                 'U20 PM-kilpailut':'pm','U17 EM-kilpailut':'em','VMM-kilpailut':'mm',
                 'Suomi Cup':'cup','Kevätkokous':'meeting','Ikäkausikilpailut':'competition',
                 'Av. EP:n piirinmestaruuskilpailut':'regional',
                 'Av. Uudenmaan, Lounais-Suomen ja Hämeen aluemestaruuskilpailut':'regional',
                 'KLL-mestaruuskilpailut, kr':'kll',
                 'Tallinn Open':'international','Pohjoismainen nuorisoturnaus':'international',
                 'European Games':'international','Arvo Haavisto (UWW)':'international',
                 'Said Tasukhanov Memorial team competition - ei vielä myönnetty':'international',
                 'Avoimet Rantapainin Viron mestaruuskilpailut':'international',
                 'Pohjoismainen SM-valmistavaleiri':'camp','Nordic training camp':'camp',
                 'Nuorten PM-kilpailut (UWW)':'pm','U17 SM-kilpailut Open':'sm',
                 'Finlandia Freestyle Cup':'cup','Pohjoismaiden EM-kilpailut':'em',
                 'UWW MM-kilpailut':'mm','Eero Tapio turnaus':'competition'}
        for title, expected in cases.items():
            with self.subTest(title=title): self.assertEqual(c.classify(title)[0],expected)
        self.assertEqual(set(c.classify('U17 t+p / U20 n / miesten SM-kilpailut, vp')[1]),
                         {'U17','U20','Naiset','Miehet','Tytöt','Pojat','Vapaapaini'})

    def test_source_changes_rejected(self):
        changes = [dict(year='2021'),dict(month='11'),dict(status='Need updated'),dict(total_events='9'),
                   dict(content='<html>Please wait while your request is being verified</html>'),dict(eventList=[])]
        for change in changes:
            with self.subTest(change=change):
                with self.assertRaises(ValueError): c.parse_month(dict(FIXTURE,**change),2026,12)
        with self.assertRaises(ValueError): c.parse_month([],2026,12)

    def test_verified_empty_month(self):
        empty = dict(status='GOOD',year='2027',month='1',total_events='0',eventList=[],content="<div class='eventon_list_event'><p class='no_events'>Ei tapahtumia</p></div>")
        self.assertEqual(c.parse_month(empty,2027,1),[])
        with self.assertRaises(ValueError): c.parse_month(dict(empty,content=''),2027,1)

    def test_merge_updates_and_removal_not_cancellation(self):
        old = c.parse_month(FIXTURE,2026,12)[:2]
        old[0] = dict(old[0],start='2099-01-01',end='2099-01-02')
        old[1] = dict(old[1],status='cancelled')
        new = dict(old[1],title='Päivitetty nimi',start='2099-02-01',end='2099-02-02')
        result = c.merge_events(old,[new],True,'2099-01-01','2100-12-31')
        byid = {e['id']:e for e in result}
        self.assertEqual(byid[old[0]['id']]['status'],'removed')
        self.assertEqual(byid[new['id']]['title'],'Päivitetty nimi')
        self.assertEqual(byid[new['id']]['status'],'cancelled')
        for complete,events in [(False,[new]),(True,[])]:
            with self.assertRaises(ValueError): c.merge_events(old,events,complete)

    def test_failed_scan_preserves_accepted_file(self):
        with tempfile.TemporaryDirectory() as temp:
            temp = Path(temp)
            out, report = temp/'calendar.json',temp/'report.json'
            accepted = '{"events": [{"id":"approved"}], "updatedAt":"old"}\n'
            out.write_text(accepted,encoding='utf-8')
            self.assertEqual(c.main(['--year','2026','--fixture-dir',str(temp),'--output',str(out),'--report',str(report)]),1)
            self.assertEqual(out.read_text(encoding='utf-8'),accepted)
            result = json.loads(report.read_text())
            self.assertFalse(result['ok'])
            self.assertFalse(result['complete'])
            self.assertTrue(result['errors'])

    def test_complete_scan_and_total_empty_guard(self):
        with tempfile.TemporaryDirectory() as folder:
            folder = Path(folder)
            output, report = folder/'data.json', folder/'report.json'
            for year in (2026,2027):
                for month in range(1,13):
                    payload = dict(status='GOOD',year=str(year),month=str(month),total_events='0',eventList=[],content="<p class='no_events'>Ei tapahtumia</p>")
                    (folder/('%04d-%02d.json' % (year,month))).write_text(json.dumps(payload),encoding='utf-8')
            december = folder/'2026-12.json'
            empty = december.read_text()
            december.write_text(json.dumps(FIXTURE),encoding='utf-8')
            argv = ['--year','2026','--fixture-dir',str(folder),'--output',str(output),'--report',str(report)]
            self.assertEqual(c.main(argv),0)
            data = json.loads(output.read_text())
            self.assertEqual(len(data['events']),8)
            self.assertEqual(data['coverage']['months'],24)
            self.assertEqual(data['coverage']['start'],'2026-01-01')
            self.assertEqual(data['coverage']['end'],'2027-12-31')
            accepted = output.read_bytes()
            expanded = copy.deepcopy(data)
            for index in range(10):
                expanded['events'].append(dict(data['events'][0],id='previously-approved-%d' % index))
            output.write_text(json.dumps(expanded),encoding='utf-8')
            expanded_bytes = output.read_bytes()
            self.assertEqual(c.main(argv),1)
            self.assertEqual(output.read_bytes(),expanded_bytes)
            self.assertIn('dropped by more than half',json.loads(report.read_text())['errors'][0])
            output.write_bytes(accepted)
            december.write_text(empty)
            self.assertEqual(c.main(argv),1)
            self.assertEqual(output.read_bytes(),accepted)
            self.assertFalse(json.loads(report.read_text())['ok'])

    def test_bot_protection_is_reported_without_retry_or_bypass(self):
        message = b'{"message":"Access denied by Imunify360 bot-protection. IPs used for automation should be whitelisted"}'
        blocked = c.HTTPError(c.ENDPOINT, 403, 'Forbidden', {}, io.BytesIO(message))
        with patch.object(c, 'urlopen', side_effect=blocked) as fetch:
            with self.assertRaisesRegex(RuntimeError, 'Painiliiton Imunify360'):
                c.fetch_month(2026, 12, 2)
            self.assertEqual(fetch.call_count, 1)
        ordinary = c.HTTPError(c.ENDPOINT, 403, 'Forbidden', {}, io.BytesIO(b'Other refusal'))
        with patch.object(c, 'urlopen', side_effect=ordinary):
            with self.assertRaises(c.HTTPError):
                c.fetch_month(2026, 12, 2)

    def test_safe_links(self):
        for value in ['javascript:alert(1)','data:text/html,test','https://user:password@site.fi/x','https://site.fi/\nunsafe']:
            self.assertEqual(c.safe_url(value),'')
        self.assertEqual(c.safe_url('//www.painiliitto.fi/kutsu.pdf'),'https://www.painiliitto.fi/kutsu.pdf')
        self.assertEqual(c.safe_url('http://www.painiliitto.fi/kutsu.pdf'),'https://www.painiliitto.fi/kutsu.pdf')


if __name__ == '__main__':
    unittest.main()
