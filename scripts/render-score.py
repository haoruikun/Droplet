"""Render the original score and cabin ambience. Requires NumPy and macOS afconvert."""
from pathlib import Path
import numpy as np
import tempfile, subprocess, wave

R = 32000
OUT = Path(__file__).resolve().parents[1] / 'assets'
rng = np.random.default_rng(1887)
def begin(duration):
    global y
    y = np.zeros((round(R*duration), 2))
def add(at, x, pan=0):
    k = round(at*R)
    if k >= len(y): return
    x = x[:len(y)-k]
    y[k:k+len(x)] += x[:, None] * np.sqrt([1-pan, 1+pan])
def note(at, midi, length, vol, pan=0, attack=.005, decay=4, bright=.1):
    t = np.arange(round(length*R))/R
    p = 2*np.pi*t*440*2**((midi-69)/12)
    env = (1-np.exp(-t/attack))*np.exp(-t*decay/length)*np.minimum(1,(length-t)/.12)
    add(at, vol*env*(np.sin(p)+bright*np.sin(2*p+np.sin(t*3))+.145*np.sin(3.002*p)+.21*np.sin(.997*p)),pan)
def hiss(at, length, volume, smooth, pan=0, attack=.004):
    t=np.arange(round(length*R))/R
    n=np.convolve(rng.normal(size=len(t)),np.ones(smooth)/np.sqrt(smooth),'same')
    add(at,n*volume*(1-np.exp(-t/attack))*np.exp(-5*t/length)*np.minimum(1,(length-t)/.1),pan)
def pulse(at, gain):
    t=np.arange(round(R*.62))/R
    add(at,np.sin(2*np.pi*(43*t+5*(1-np.exp(-t*27))))*np.exp(-t*10)*gain)
    hiss(at,.09,gain*.10,4)
def export(name, gain):
    for offset,amount in [(.163,.155),(.281,.12),(.433,.074),(.793,.058)]:
        n=round(R*offset)
        y[n:]+=amount*y[:-n,::-1]
    n=round(.65*R)
    y[-n:]*=np.linspace(1,0,n)[:,None]
    with tempfile.TemporaryDirectory() as tmp:
        wav=Path(tmp)/'audio.wav'
        with wave.open(str(wav),'wb') as w:
            w.setparams((2,2,R,0,'NONE','NONE'))
            w.writeframes((np.tanh(y*gain)*30000).astype('<i2').tobytes())
        target=OUT/(name+'.m4a')
        subprocess.run(['afconvert','-f','m4af','-d','aac','-b','96000',str(wav),str(target)],check=True)

# 48 bars at 120 BPM. A four-note figure gradually rises above a low pulse.
begin(96)
chords=[(38,53,57,64,69),(34,53,57,62,65),(41,53,60,64,69),(36,55,60,62,67),
        (38,53,57,62,72),(31,50,58,62,69),(34,53,60,65,69),(33,52,57,64,70)]
for bar in range(48):
    a=2*bar
    root,*ch=chords[(bar//2)%8]
    energy=[.65,.87,1,.83,1.05,.49][bar//8]
    if not bar%2:
        for j,m in enumerate(ch):
            note(a+j*.036,m,6.3,.073*energy,(-1)**j*.56,.48,1.6,.24)
            note(a+.037*j,m-12,5.6,.043*energy,(-1)**(j+1)*.63,.23,2.7)
        hiss(a,5.4,.023,32,.2,1.3)
    note(a,root,2.7,.18*energy,0,.066,2.8,.25)
    for j,v in enumerate([0,1,3,1,2,0,3,2]):
        if bar<3 and j%2: continue
        note(a+j*.25,ch[v]+(12 if j in (2,6) else 0),.83,energy*(.049 if j%2 else .076),.48*np.sin(j*1.83),.009,4,.39)
    if 1<=bar<44:
        for j in ([0,1.5] if bar<7 else [0,.75,1,1.5]):
            pulse(a+j,energy*(.37 if j==0 else .188))
        hiss(a+1,.44,energy*.057,6,-.23)
        if bar>7:
            for j in range(4): hiss(a+.25+.5*j,.139,.026,1,.4)
    if bar%4 in (1,2):
        for j,i in enumerate([3,2,0]):
            note(a+[0,.73,1.03][j],ch[i]+12,2.45,.061*energy,.34,.028,3.7)
export('orbit',1.04)

begin(11)
for k in [29,36,48,54,65]: note(0,k,11,.083,.4*np.sin(k),.37,1.03)
hiss(0,11,.048,137,-.1,.42)
for i,a in enumerate([.35,2.4,4.5,6,7,7.75,8.35,8.8,9.2,9.56,9.83]):
    note(a,81 if i<3 else 76,.39,.068,(-1)**i*.44,.004,7)
    note(a+.105,88,.31,.026)
    pulse(a,.11)
hiss(8.8,2.2,.22,13,.2,1.)
export('containment',1.2)

begin(16.24)
for k in [25,32,39,44,48]: note(0,k,12,.09,.3,.3,1.35)
for i in range(9):
    note(.18+i*1.12,67,.88,.057,-.33,.12,2,.48)
    note(.46+i*1.12,62,.77,.067,.36,.095,2)
    hiss(i*1.12,.31,.029,6)
hiss(9,3.5,.22,39,.07,.67)
pulse(10.34,.46)
hiss(10.45,4,.185,83)
note(11,26,5,.21)
hiss(13.37,2.5,.088,10,.44,.5)
export('evacuation',1.25)
