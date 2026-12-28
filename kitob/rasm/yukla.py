# python3 rasm/yukla.py  → manba.json dagi yo'q suratlarni yuklaydi (Pexels, 1600 px)
import json,os,subprocess,time
D=os.path.dirname(os.path.abspath(__file__))
for n,r in json.load(open(D+'/manba.json')).items():
    f=f"{D}/{r['fayl']}"
    if os.path.exists(f) or 'pexels.com' not in r['havola']: continue
    i=r['havola'].strip('/').split('-')[-1].split('/')[-1]
    c=subprocess.run(['curl','-s','-m','30','-o',f,'-w','%{http_code}',f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=1600'],capture_output=True,text=True).stdout
    print(n,c); time.sleep(.4)
    if c!='200': os.remove(f)
