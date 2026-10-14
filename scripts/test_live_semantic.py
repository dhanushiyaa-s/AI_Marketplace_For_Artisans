import urllib.request
import json

# 1. Fetch live products from backend
req = urllib.request.Request('http://localhost:5000/api/products')
with urllib.request.urlopen(req) as resp:
    data = json.loads(resp.read().decode('utf-8'))
    prods = data['data']['products']

print(f"Fetched {len(prods)} products from PostgreSQL backend.")

# 2. Test Kannada query: 'ಮಕ್ಕಳ ಆಟಿಕೆಗಳು' (Children's toys)
payload_kn = {'query': 'ಮಕ್ಕಳ ಆಟಿಕೆಗಳು', 'products': prods, 'top_k': 3}
search_req = urllib.request.Request(
    'http://localhost:8000/api/v1/ai/semantic-search',
    data=json.dumps(payload_kn).encode('utf-8'),
    headers={'Content-Type': 'application/json'}
)
with urllib.request.urlopen(search_req) as resp:
    res = json.loads(resp.read().decode('utf-8'))
    print('\n[KANNADA QUERY: ಮಕ್ಕಳ ಆಟಿಕೆಗಳು (Children toys)]')
    for r in res['results'][:3]:
        print(f"  Similarity: {r.get('similarity_score')} -> {r['title']} ({r['originState']})")

# 3. Test Hindi query: 'नीले रंग के मिट्टी के बर्तन और फूलदान' (Blue pottery vase)
payload_hi = {'query': 'नीले रंग के मिट्टी के बर्तन और फूलदान', 'products': prods, 'top_k': 3}
search_req_hi = urllib.request.Request(
    'http://localhost:8000/api/v1/ai/semantic-search',
    data=json.dumps(payload_hi).encode('utf-8'),
    headers={'Content-Type': 'application/json'}
)
with urllib.request.urlopen(search_req_hi) as resp:
    res_hi = json.loads(resp.read().decode('utf-8'))
    print('\n[HINDI QUERY: नीले रंग के मिट्टी के बर्तन और फूलदान (Blue pottery vase)]')
    for r in res_hi['results'][:3]:
        print(f"  Similarity: {r.get('similarity_score')} -> {r['title']} ({r['originState']})")

# 4. Test English query: 'pure pashmina cashmere wool shawl'
payload_en = {'query': 'pure pashmina cashmere wool shawl', 'products': prods, 'top_k': 3}
search_req_en = urllib.request.Request(
    'http://localhost:8000/api/v1/ai/semantic-search',
    data=json.dumps(payload_en).encode('utf-8'),
    headers={'Content-Type': 'application/json'}
)
with urllib.request.urlopen(search_req_en) as resp:
    res_en = json.loads(resp.read().decode('utf-8'))
    print('\n[ENGLISH QUERY: pure pashmina cashmere wool shawl]')
    for r in res_en['results'][:3]:
        print(f"  Similarity: {r.get('similarity_score')} -> {r['title']} ({r['originState']})")
