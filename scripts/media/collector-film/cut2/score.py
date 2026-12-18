"""Original 12-second stereo score. All synthesis is local, no samples required."""
from pathlib import Path
import wave
import numpy as np
S=48000
rng=np.random.default_rng(1600)
out=Path(__file__).resolve().parents[4]/'.showcase-qa/cut2'
out.mkdir(parents=True,exist_ok=True)
bus=np.zeros((S*12,2))
send=bus.copy()
tau=2*np.pi
def times(duration):
    return np.arange(round(S*duration))/S
def add(at,sound,gain,pan=0,wet=.15):
    i=round(at*S)
    length=min(len(sound),len(bus)-i)
    tail=np.minimum(1,np.arange(len(sound),0,-1)/120)
    p=np.broadcast_to(pan,sound.shape)
    buf=(sound*tail*gain)[:,None]*np.stack([np.sqrt(1-p),np.sqrt(1+p)],axis=-1)
    bus[i:i+length]+=buf[:length]
    send[i:i+length]+=wet*buf[:length]
def noise(t,lo,hi):
    f=np.fft.rfftfreq(len(t),1/S)
    band=1/np.sqrt((1+(f/hi)**6)*(1+(lo/np.maximum(f,1))**6))
    x=np.fft.irfft(np.fft.rfft(rng.normal(size=len(t)))*band,n=len(t))
    return x/np.std(x)
def hz(n):
    return 440*2**((n-69)/12)
def key(at,n,v,pan=0,d=.55):
    t=times(d*4)
    phi=tau*hz(n)*t
    x=np.sin(phi+.64*np.exp(-t/.086)*np.sin(2.002*phi))
    x+=.26*np.sin(phi*2.005+.12)*np.exp(-t/.19)+.14*np.sin(phi*3.99)*np.exp(-t/.085)
    add(at,x*(1-np.exp(-t/.004))*np.exp(-t/d),v,pan,.52)
def pad(at,chord,gain):
    t=times(3.55)
    for i,n in enumerate(chord):
        f=hz(n)
        for a in [-1,1]:
            phase=tau*(f*(1+a*.0016)*t+.054*np.sin(4*t+i)+rng.random())
            x=np.sin(phase)+.16*np.sin(phase*2)+.065*np.sin(phase*3)
            env=(1-np.exp(-t/.26))*np.exp(-t/1.85)*np.clip((3.55-t)/.95,0,1)
            add(at,x*env,gain,a*.54,.43)
def impact(at,n,v):
    t=times(1.38)
    p=tau*(hz(n)*t+2.36*(1-np.exp(-t/.026)))
    x=np.sin(p)+.35*np.sin(2*p)+.12*np.sin(p*3)
    add(at,np.tanh(x*1.28)*np.exp(-t/.39)*(1-np.exp(-t/.002)),v,0,.055)
def tick(at,v,pan,n=1):
    t=times(.09)
    a=noise(t,2000,9000)*np.exp(-t/.003)
    b=sum(np.sin(tau*t*f*n)*np.exp(-t/d) for f,d in [(536,.009),(1265,.007),(3162,.004)])
    add(at,(a+.66*b)*(1-np.exp(-t/.00028)),v,pan,.14)
def air(at,before,after,v,pan):
    t=times(before+after)
    a=np.where(t<before,(t-before)/before,(t-before)/after)
    env=np.exp(-6*a*a)
    x=noise(t,75,610)+.26*noise(t,850,3200)*env+.075*noise(t,4000,10000)
    add(at-before,x*env,v*.65,pan*np.sin(np.pi*a),.22)
def bell(at,n,v,pan):
    t=times(2.25)
    p=tau*hz(n)*t
    x=sum(a*np.sin(p*r)*np.exp(-t/d) for a,r,d in [(1,1,.29),(.36,2.004,.2),(.17,3.02,.155),(.09,5.34,.063)])
    add(at,x*(1-np.exp(-t/.002)),v*.82,pan,.65)
# Soft harmonic bed, broken chords in D and B minor.
for a,chord in [(0,[50,57,61,66]),(2,[47,54,57,62]),(4.38,[43,54,59,62]),(6.47,[45,52,59,61]),(8.4,[50,57,61,66]),(10.75,[50,57,66])]:
    pad(a,chord,.022)
for at,n,v in [(0,38,.32),(1.48,33,.29),(2.49,35,.29),(3.75,35,.18),(4.5,31,.25),(5.49,31,.28),(6.50,33,.23),(7.50,33,.15),(8.48,38,.35),(9.5,38,.16),(10.98,38,.28)]:
    impact(at,n,v)
for a,k,v in [(.02,66,.118),(.26,73,.075),(.51,69,.095),(1.5,57,.077),(2.25,61,.067),(2.52,62,.099),(3.76,66,.082),(4.02,69,.064),(5.50,59,.105),(5.75,64,.074),(6,66,.069),(7.38,64,.058),(7.76,69,.071),(8.51,66,.122),(8.76,73,.088),(9,69,.114),(9.76,76,.071),(10.25,73,.073),(11,62,.095),(11.03,69,.065)]:
    key(a,k,v,rng.uniform(-.35,.35),.42)
# Sweeps follow the lens and the expanding poster. The grid has a fine ratchet.
for args in [(1.39,.68,.45,.052,-.78),(2.16,.38,.46,.033,.63),(3.79,.45,.47,.036,-.58),(4.99,.54,.57,.045,.82),(6.16,.31,.24,.012,.53),(6.96,.36,.25,.026,-.46),(8.34,.55,.59,.048,.8),(10.94,.47,.42,.037,-.6)]:
    air(*args)
for i in range(17):
    u=i/16
    tick(4.61+.8*u,.023*np.sin(np.pi*u),u-.5,.72+.72*u)
# Tactile button travel and separate confirmation tones.
for a,p in [(3,.28),(4.5,.45),(6.5,.43)]:
    tick(a,.116,p,.82)
    tick(a+.056,.056,p,1.19)
bell(3.025,78,.101,.16)
bell(3.14,81,.064,-.13)
bell(4.52,71,.067,.18)
bell(5.47,78,.067,-.25)
bell(6.51,76,.088,.18)
bell(6.59,81,.079,-.21)
for i in range(3):
    tick(7.03+.13*i,.061,.36,.87+i*.14)
bell(8.51,81,.058,.15)
bell(11.13,78,.094,-.16)
# Short stereo room, tapered release and soft peak control.
for side in [0,1]:
    t=times(1.6)
    h=noise(t,230,5300)*np.exp(-t/.32)*np.minimum(1,t/.045)
    h/=np.linalg.norm(h)
    n=2**20
    reverb=np.fft.irfft(np.fft.rfft(send[:,side],n)*np.fft.rfft(h,n),n)
    bus[:,side]+=reverb[:len(bus)]*.67
bus*=np.minimum(1,np.arange(len(bus),0,-1)/(.58*S))[:,None]
bus=.89*np.tanh(bus*1.74)
with wave.open(str(out/'score.wav'),'wb') as w:
    w.setparams((2,2,S,0,'NONE',''))
    w.writeframes((bus*32767).astype('<i2').tobytes())
