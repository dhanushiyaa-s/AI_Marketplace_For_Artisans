import psycopg2
import json

url = 'postgresql://postgres:postgres@localhost:5432/kalakrit_dev'
conn = psycopg2.connect(url)
cur = conn.cursor()
cur.execute('SELECT id, title, "isSample", "titleTranslations" FROM "Product" WHERE status = \'PUBLISHED\';')
rows = cur.fetchall()
print(f"Total published products: {len(rows)}")
for r in rows:
    print(r[0], r[1], r[2], r[3])
cur.close()
conn.close()
