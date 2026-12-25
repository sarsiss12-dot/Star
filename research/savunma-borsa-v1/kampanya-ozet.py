"""H-kampanya çıktılarının özeti: uygun AI-ay başına ilan sıklığı, aylık pay, eşleşme, gerçek teslim. python3 kampanya-ozet.py <dizin>"""
import glob, json, os, sys
STR = {'nul','aet','exp','nan','qcr','neu','bio'}
KUR = {'ene':1}
print('| Kayıt | Kol | Uygun AI-ay | İnceleme | Rota sorgusu | Aylık/tek ilan | Uygun AI-ay başına ilan | Teklif+karşı | Eşleşme aylık/tek | Teslim aylık/tek | Normal mal aylık | Normal mal tek | Özel materyal | Kayıp | Kriz-ay | Enerji stoku |')
print('|'+'---|'*16)
for f in sorted(glob.glob(sys.argv[1]+'/*.json'), key=lambda f: (os.path.basename(f).split('-',1)[1], {'k0':0,'a0':1,'a2':2}[os.path.basename(f)[:2]])):
    d = json.load(open(f)); s = d['summary']; m = s['delivered']['monthly']; o = s['delivered']['once']
    n = lambda q: round(sum(v for k, v in q.items() if k not in STR)); r = lambda q: round(sum(v for k, v in q.items() if k in STR))
    ad = d['aidMonths']; kol, ad_ = os.path.basename(f)[:-5].split('-', 1)
    print('|', ad_, '|', kol, '|', ad, '|', s['review'], '|', s['route'], '|', f"{s['posts']['monthly']}/{s['posts']['once']}", '|',
          f"{(s['posts']['monthly']+s['posts']['once'])/ad:.2f}" if ad else '—', '|', s['bids']+s['counters'], '|', f"{s['matches']['monthly']}/{s['matches']['once']}", '|',
          f"{s['deliveries']['monthly']}/{s['deliveries']['once']}", '|', n(m), '|', n(o), '|', r(m)+r(o), '|', round(sum(s['lost'].values())), '|', d['crisisMonths'], '|', round(s['energy']), '|')
