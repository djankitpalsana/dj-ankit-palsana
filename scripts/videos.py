"""YouTube RSS feed se latest videos videos.json me likhta hai."""
import json, sys, time, urllib.request, xml.etree.ElementTree as ET

URL = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCR2AoAnpPpq1J66m0N_bIaw'
NS = {'a': 'http://www.w3.org/2005/Atom', 'yt': 'http://www.youtube.com/xml/schemas/2015'}

req = urllib.request.Request(URL, headers={'User-Agent': 'Mozilla/5.0'})
root = None
for attempt in range(5):
    try:
        root = ET.fromstring(urllib.request.urlopen(req, timeout=30).read())
        break
    except (OSError, ET.ParseError) as err:
        print('Try', attempt + 1, 'failed:', err)
        time.sleep(20)
if root is None:
    # YouTube kabhi-kabhi error deta hai: purani list rehne do, agle ghante phir try hoga
    print('::warning::YouTube feed nahi mila, purani video list rakhi gayi')
    sys.exit(0)
videos = [{'id': e.findtext('yt:videoId', namespaces=NS), 'title': e.findtext('a:title', namespaces=NS)}
          for e in root.findall('a:entry', NS)][:12]
if videos:
    with open('videos.json', 'w', encoding='utf-8') as f:
        json.dump(videos, f, ensure_ascii=False, indent=2)
print(len(videos), 'videos')
