"""Builds stillfall/download/stillfall-offline.zip with the same code as workshop's con/zips.py, without needing the rest of the site.
python3 dev/r4-bakunawa/zip.py REPO ESBUILD   (ESBUILD: the esbuild program)"""
import sys,os,re,html,subprocess,zipfile
R=os.path.abspath(sys.argv[1])+'/';eb=sys.argv[2]
src=subprocess.run(['git','-C',R,'show','origin/workshop:con/zips.py'],capture_output=True,text=True,check=True).stdout
old=zipfile.ZipFile(R+'stillfall/download/stillfall-offline.zip');names=set(old.namelist());rd=old.read('Stillfall/READ ME.txt').decode();line=rd.split('\n')[2]
src=src.replace("sys.path.insert(0,'/fnw/con');from data import *","").replace('/fnw/eb/node_modules/.bin/esbuild',eb).split("if __name__=='__main__':")[0]
G={'R':R,'U':'https://vanity102-crypto.github.io/first-normal/','NAME':{'stillfall':'Stillfall'},'D':{'stillfall':(0,html.escape(line,quote=False))},'__name__':'z'};exec(src,G)
print('zip',G['one']('stillfall'));new=zipfile.ZipFile(R+'stillfall/download/stillfall-offline.zip');print('missing',names-set(new.namelist()),'added',set(new.namelist())-names,'read me same',new.read('Stillfall/READ ME.txt').decode()==rd)
