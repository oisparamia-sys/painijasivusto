"""Validate each public-source URL before urllib opens a connection."""
import urllib.parse,urllib.request

def validate_url(value,hosts):
 try:
  u=urllib.parse.urlsplit(value)
  valid=u.scheme=='https' and u.hostname in hosts and u.port in (None,443) and not u.username and not u.password and not any(ord(c)<33 for c in value)
 except (ValueError,TypeError):valid=False
 if not valid:raise ValueError('Lähteen osoite tai uudelleenohjaus ei kelpaa: vain sallitut HTTPS-palvelimet ja portti 443 hyväksytään')
 return value

class SourceRedirect(urllib.request.HTTPRedirectHandler):
 max_redirections=5
 max_repeats=2
 def __init__(self,hosts):self.hosts=frozenset(hosts)
 def redirect_request(self,req,fp,code,msg,headers,newurl):
  validate_url(newurl,self.hosts)
  return super().redirect_request(req,fp,code,msg,headers,newurl)

def open_source(request,hosts,timeout=30):
 validate_url(request.full_url if isinstance(request,urllib.request.Request) else request,hosts)
 opener=urllib.request.build_opener(SourceRedirect(hosts))
 return opener.open(request,timeout=timeout)
