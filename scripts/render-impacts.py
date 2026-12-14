"""Render the five stereo hull impacts offline. Run with Python and NumPy."""
from pathlib import Path
import numpy as np

RATE = 32000
N = int(RATE * 2.24)
t = np.arange(N) / RATE
freq = np.fft.rfftfreq(N, 1/RATE)
TAU = 2*np.pi

# Primary drop, hull resonance, attack, debris strength, secondary events
# (time, pitch, strength, pan). The first event always starts on contact.
profiles = [
    # Hull split. A single deep thump followed by plates rattling loose.
    (152, 37, .009, .95, [(.126, 135, .29, -.32)]),
    # Engine implosion. Slower, weightier low end with a late pressure wave.
    (116, 29, .026, .48, [(.375, 83, .25, .21)]),
    # Chain reaction. Ignitions propagate through neighbouring compartments.
    (172, 41, .006, .75, [(.103, 136, .60, -.39), (.194, 197, .28, .56), (.419, 112, .59, .28)]),
    # Armour shear. Metal buckles just before the body gives way.
    (190, 46, .121, 1.32, [(.247, 94, .37, -.25)]),
    # Core breach. A short precursor and a much larger delayed blast.
    (138, 34, .009, .65, [(.267, 146, 1.12, .1), (.67, 73, .23, -.47)])
]

def render(index, profile):
    high,base,delay,scatter,events = profile
    rng = np.random.default_rng(71439+index*71)
    field = np.zeros((N,2))
    def put(x,pan=0):
        field[:,0] += x*np.sqrt(1-pan)
        field[:,1] += x*np.sqrt(1+pan)
    def noise(low,high):
        band = (1+(freq/high)**6)**-.5 * (1+(low/np.maximum(freq,.01))**6)**-.5
        n = np.fft.irfft(np.fft.rfft(rng.standard_normal(N))*band,n=N)
        return n/np.std(n)
    def env(start,rise,fall):
        a = np.maximum(t-start,0)
        return (1-np.exp(-a/rise))*np.exp(-a/fall)
    def drop(start,top,bottom,k):
        a = np.maximum(t-start,0)
        return np.sin(TAU*(bottom*a+(top-bottom)*k*(1-np.exp(-a/k))))
    # Transient followed by the descending low modes heard in the bay exit.
    def boom(start,top,root,strength,pan=0,tail=1):
        punch = drop(start,top,root,.047*tail)
        body = drop(start,top*.60,root*.92,.14*tail)
        air = noise(57,384)*env(start,.008,.118*tail)
        crack = noise(720,7600)*env(start,.00065,.014)
        sub = (punch*env(start,.004,.156*tail)+.63*body*env(start,.023,.26*tail))
        put(strength*(.7*sub+.44*air+(.145 if start>.14 else .29)*crack),pan*.57)
        for side in [-1,1]:
            roar = noise(105,1820)*env(start,.007,.095*tail)
            wash = noise(36,174)*env(start,.052,.315*tail)
            put(strength*(.21*roar+.23*wash),side*.76+pan*.24)
    bite=[1.1,.57,.95,1.08,.51][index]
    put(bite*(noise(1380,9700)*env(0,.00042,.009)*.36+noise(270,1640)*env(0,.00084,.03)*.27))
    put(drop(0,670,86,.008)*env(0,.001,.026)*.47*bite)
    boom(delay,high,base, .53 if index==4 else 1,tail=[1,1.38,.85,.88,1][index])
    for when,top,amp,pan in events:
        boom(when,top,base*.89,amp,pan,.64 if index==2 else 1.03)
    # Inharmonic steel modes, torn bulkheads, then low-passed rushing air.
    for f,g in zip([1,1.54,2.21,3.87,5.16,8.18],[.16,.11,.078,.051,.036,.024]):
        hz = high*1.48*f
        onset = rng.uniform(.0003,.009)
        tone = drop(onset,hz*1.25,hz*.78,.03)
        put(scatter*g*tone*env(onset,.0006,.112/np.sqrt(f)),rng.uniform(-.45,.45))
    for side in [-1,1]:
        put(.174*noise(186,960)*env(delay+.034,.031,.26),side*.82)
        put(.105*noise(41,129)*env(delay+.11,.09,.47),side*.67)
        put(.064*noise(260,1950)*env(.085,.13,.355),side*.96)
    if index==3:
        # Strained metal first, with a second short scrape on separation.
        for a in [0,.058,.161]:
            put(.34*noise(680,2290)*env(a,.001,.052)+.155*drop(a,1280,478,.068)*env(a,.004,.078),-.3 if a==0 else .46)
    if index==4:
        put(.25*noise(222,1320)*env(.093,.135,.128)+.24*drop(.041,58,210,.172)*env(.041,.075,.111))
    if index in (1,4):
        a=.18 if index==1 else .26
        put(.24*drop(a,96,31,.23)*env(a,.046,.32))
    # Irregular fragment impacts and ricochets. Each is a short noise grain,
    # with no persistent high sine tone after the blast.
    for _ in range(round(48*scatter)):
        a = .019+rng.random()**1.8*(1.24 if index==3 else .98)
        length = min(int(.16*RATE),N-int(a*RATE))
        u=t[:length]
        raw=rng.standard_normal(length)
        grain=np.convolve(raw,[.18,.32,.35,.15],mode='same')*np.exp(-u/rng.uniform(.002,.018))
        hz=rng.uniform(362,2510)
        grain+=.17*np.sin(TAU*hz*u)*np.exp(-u/rng.uniform(.014,.052))
        grain*=np.minimum(1,u/.00045)*rng.uniform(.058,.29)*np.exp(-a*2.45)
        pan=rng.uniform(-.99,.99)
        field[int(a*RATE):int(a*RATE)+length]+=grain[:,None]*np.sqrt([1-pan,1+pan])
    # Early structural reflections. Keep bass centred in the stereo field.
    dry=field.copy()
    for _ in range(25):
        n=int(rng.uniform(.011,.146)*RATE)
        field[n:]+=dry[:-n,::-1]*rng.uniform(-.082,.082)*np.exp(-n/(RATE*.13))
    low = np.fft.irfft(np.fft.rfft(field,axis=0)/(1+(freq[:,None]/116)**6),n=N,axis=0)
    field+=low.mean(axis=1,keepdims=True)-low
    field=np.fft.irfft(np.fft.rfft(field,axis=0)*(1-1/(1+(freq[:,None]/29)**6)),n=N,axis=0)
    field*=np.minimum(1,t[:,None]/.0004)*np.minimum(1,(t[-1]-t[:,None])/.34)
    # Soft crest limiting with similar perceived weight across the five hits.
    field=.94*np.tanh(field*(.192/np.std(field)))
    print(index, 'peak, rms', round(float(abs(field).max()),3),round(float(np.std(field)),3))
    return field

if __name__=='__main__':
    clips=[render(i,p) for i,p in enumerate(profiles)]
    path=Path(__file__).resolve().parent.parent/'assets'/'hull-impacts.pcm'
    path.write_bytes((np.concatenate(clips)*32767).round().astype('<i2').tobytes())
