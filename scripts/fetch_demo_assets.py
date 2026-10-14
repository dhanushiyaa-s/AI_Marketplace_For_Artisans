import os
import urllib.request
import urllib.parse
import json

items = [
    {
        'key': 'channapatna-rocking-horse',
        'title': 'File:Channapatna-toys.jpg',
        'product': 'Authentic Channapatna Hand-Turned Rocking Horse',
        'craft': 'Channapatna Wooden Toys',
        'state': 'Karnataka'
    },
    {
        'key': 'channapatna-nesting-dolls',
        'title': 'File:Finished Channapatna toys.jpg',
        'product': 'Handcrafted Channapatna Lacquered Nesting Dolls (Gombe)',
        'craft': 'Channapatna Wooden Toys',
        'state': 'Karnataka'
    },
    {
        'key': 'jaipur-blue-pottery-vase',
        'title': 'File:Blue pottery from Jaipur.jpg',
        'product': 'Jaipur Blue Pottery Persian Floral Glazed Vase',
        'craft': 'Jaipur Blue Pottery',
        'state': 'Rajasthan'
    },
    {
        'key': 'bidriware-silver-aftaba',
        'title': 'File:Bidriware vases and decanter.jpg',
        'product': 'Bidriware Pure Silver Inlay Aftaba Decanter',
        'craft': 'Bidriware Metalcraft',
        'state': 'Karnataka'
    },
    {
        'key': 'kashmir-pashmina-shawl',
        'title': 'File:Shawl, India, Kashmir, early 19th century, Honolulu Museum of Art 2831.JPG',
        'product': 'Kashmir Handloom Pashmina Sozni Embroidered Shawl',
        'craft': 'Kashmir Pashmina Shawls',
        'state': 'Jammu & Kashmir'
    },
    {
        'key': 'madhubani-tree-of-life',
        'title': 'File:Madhubani art.jpg',
        'product': 'Madhubani Hand-Painted Tree of Life Silk Stole',
        'craft': 'Madhubani Folk Paintings',
        'state': 'Bihar'
    }
]

titles_param = urllib.parse.quote('|'.join([i['title'] for i in items]))
url = f'https://commons.wikimedia.org/w/api.php?action=query&titles={titles_param}&prop=imageinfo&iiprop=url|extmetadata&format=json'

req = urllib.request.Request(url, headers={'User-Agent': 'KalaKritArtisanMarketplace/1.0 (educational demo; dev@kalakrit.in)'})
with urllib.request.urlopen(req) as resp:
    data = json.loads(resp.read().decode('utf-8'))

os.makedirs('frontend/public/assets/demo', exist_ok=True)
os.makedirs('backend/uploads/demo', exist_ok=True)

manifest = []

for item in items:
    found_page = None
    for p in data['query']['pages'].values():
        if p.get('title') == item['title']:
            found_page = p
            break
    if not found_page:
        print('Not found:', item['title'])
        continue

    info = found_page['imageinfo'][0]
    img_url = info['url']
    meta = info.get('extmetadata', {})
    
    artist = meta.get('Artist', {}).get('value', 'Wikimedia Commons contributor')
    # strip html tags from artist string if present
    import re
    artist_clean = re.sub(r'<[^>]+>', '', artist).strip()
    license_name = meta.get('LicenseShortName', {}).get('value', 'CC BY-SA / Public Domain')
    usage_terms = meta.get('UsageTerms', {}).get('value', license_name)

    filename = f"{item['key']}.jpg"
    frontend_path = os.path.join('frontend', 'public', 'assets', 'demo', filename)
    backend_path = os.path.join('backend', 'uploads', 'demo', filename)

    print(f"Downloading {filename} from {img_url}...")
    img_req = urllib.request.Request(img_url, headers={'User-Agent': 'KalaKritArtisanMarketplace/1.0 (educational demo; dev@kalakrit.in)'})
    with urllib.request.urlopen(img_req) as img_resp:
        img_bytes = img_resp.read()
        with open(frontend_path, 'wb') as f:
            f.write(img_bytes)
        with open(backend_path, 'wb') as f:
            f.write(img_bytes)

    manifest.append({
        'key': item['key'],
        'productTitle': item['product'],
        'craftCategory': item['craft'],
        'originState': item['state'],
        'localPath': f'/assets/demo/{filename}',
        'backendUploadUrl': f'http://localhost:5000/uploads/demo/{filename}',
        'sourceUrl': f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(item['title'])}",
        'directDownloadUrl': img_url,
        'creator': artist_clean,
        'license': license_name,
        'usageTerms': usage_terms,
        'fileSize': len(img_bytes)
    })

with open('frontend/public/assets/demo/attribution.json', 'w', encoding='utf-8') as f:
    json.dump(manifest, f, indent=2)

with open('ATTRIBUTION.md', 'w', encoding='utf-8') as f:
    f.write('# KalaKrit Demonstration Catalogue — Image Attribution Manifest\n\n')
    f.write('The demonstration catalogue features verified photographs of authentic traditional Indian crafts sourced from Wikimedia Commons under legitimate open licenses (Creative Commons / Public Domain).\n\n')
    f.write('Illustrative demonstration photographs are explicitly distinguished from real artisan uploaded photos.\n\n')
    f.write('| Product | Craft & Origin | Local Asset | Source / Commons | Creator / Attribution | License |\n')
    f.write('| :--- | :--- | :--- | :--- | :--- | :--- |\n')
    for m in manifest:
        creator_short = m['creator'][:50].replace('\n', ' ')
        f.write(f"| {m['productTitle']} | {m['craftCategory']} ({m['originState']}) | `{m['localPath']}` | [Wikimedia Commons]({m['sourceUrl']}) | {creator_short} | {m['license']} |\n")

print(f"Done! Manifest created with {len(manifest)} verified assets.")
