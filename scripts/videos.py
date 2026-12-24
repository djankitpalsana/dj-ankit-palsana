"""YouTube RSS feed se latest videos videos.json me likhta hai."""
import json, urllib.request, xml.etree.ElementTree as ET

URL = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCR2AoAnpPpq1J66m0N_bIaw'
NS = {'a': 'http://www.w3.org/2005/Atom', 'yt': 'http://www.youtube.com/xml/schemas/2015'}

req = urllib.request.Request(URL, headers={'User-Agent': 'Mozilla/5.0'})
root = ET.fromstring(urllib.request.urlopen(req, timeout=30).read())
videos = [{'id': e.findtext('yt:videoId', namespaces=NS), 'title': e.findtext('a:title', namespaces=NS)}
          for e in root.findall('a:entry', NS)][:12]
if videos:
    with open('videos.json', 'w', encoding='utf-8') as f:
        json.dump(videos, f, ensure_ascii=False, indent=2)
print(len(videos), 'videos')
