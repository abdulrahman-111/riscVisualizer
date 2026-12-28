"""Render the GPIO latch, soft interface tones and cinematic logo swell with the standard library."""
import math
import random
import wave
from array import array
from pathlib import Path

RATE = 44100
OUT = Path(__file__).resolve().parents[1] / "sounds"


class Recording:
    def __init__(self, seconds):
        self.tracks = [[0.] * int(seconds*RATE) for _ in range(2)]
        self.random = random.Random(42)

    def add(self, start, signal, pan=0):
        offset = round(start*RATE)
        for track, side in zip(self.tracks, (-1, 1)):
            level = math.sqrt((1+side*pan)/2)
            pos = offset+round(max(0,-side*pan)*22)
            for i,v in enumerate(signal[:len(track)-pos]):
                track[pos+i] += v*level

    def impact(self, start, scale, power, pan=0, tail=1):
        # Excite the switch housing, spring, and contact with a short noise burst.
        length = int(RATE*.115*tail)
        hit = [0.]*length
        for freq, decay, amp in [(206,.019,.48),(371,.012,.3),(734,.009,.32),
                                 (1247,.005,.22),(2950,.004,.18),(5341,.002,.12)]:
            angle = math.tau*freq*scale*self.random.uniform(.91,1.09)/RATE
            phase = self.random.uniform(0,math.pi)
            for i in range(length):
                t = i/RATE
                hit[i] += amp*math.sin(phase+i*angle)*math.exp(-t/(decay*tail))
        for i in range(length):
            t = i/RATE
            hit[i] = power*min(1,t/.00045)*(hit[i]+self.random.uniform(-.48,.48)*math.exp(-t/.002))
        self.add(start,hit,pan)

    def latch(self,start,scale=1,power=1,pan=0):
        self.impact(start,scale*1.58,power*.46,pan,.48)
        self.impact(start+.009,scale,power,pan)
        self.impact(start+.021,scale*1.24,power*.17,pan,.45)

    def save(self,name,peak):
        for side,track in enumerate(self.tracks):
            # Early reflections from the case and desk.
            for ms,gain in [(7,.12),(16,.09),(29,.06),(53,.045)]:
                delay=int(RATE*(ms+side*1.6)/1000)
                for i in range(delay,len(track)):
                    track[i]+=track[i-delay]*gain
        amplitude=max(abs(v) for track in self.tracks for v in track)
        pcm=array("h",(int(32767*peak*v/amplitude) for pair in zip(*self.tracks) for v in pair))
        with wave.open(str(OUT/(name+".wav")),"wb") as file:
            file.setparams((2,2,RATE,0,"NONE","NONE"))
            file.writeframes(pcm.tobytes())


def ease(x):
    x = max(0.,min(1.,x))
    return x*x*(3-2*x)


def tone(sound,start,duration,hz,gain,attack,pan=0,drift=0):
    """Round the attack and release to keep even short cues click-free."""
    samples=[]
    phase=0
    for i in range(int(RATE*duration)):
        t=i/RATE
        phase+=math.tau*(hz+drift*math.exp(-t/.19))/RATE
        envelope=ease(t/attack)*ease((duration-t)/(duration-attack))**2
        samples.append(gain*math.sin(phase)*envelope)
    sound.add(start,samples,pan)


def opening():
    # A tonal swell resolves into a low, soft impact as the outline closes.
    s=Recording(3.35)
    for side in (-1,1):
        tone(s,.03,2.97,110+side*.29,.17,1.12,side*.56,-4)
        tone(s,.23,2.92,220+side*.46,.071,1.12,side*.82,-3)
        tone(s,.54,2.63,440+side*.82,.025,1.03,side*.92,-2)
    tone(s,.75,2.46,55,.46,.42,drift=12)
    tone(s,1.02,1.37,54.7,.18,.12,drift=24)
    tone(s,1.04,2.2,164.87,.081,.35)
    s.save("start",.49)


if __name__=="__main__":
    OUT.mkdir(exist_ok=True)
    # The original mechanical contact is reserved for physical switches.
    switch=Recording(.18)
    switch.latch(0,1.35)
    switch.save("gpio",.16)
    for name,hz,length,peak in [
        ("step",510,.090,.052),("run",590,.145,.073),
        ("stop",392,.135,.067),("forward",640,.104,.051),
        ("stall",310,.164,.073),("redirect",448,.125,.061),
        ("complete",735,.31,.082)]:
        s=Recording(length+.1)
        tone(s,0,length,hz,1,.014)
        s.save(name,peak)
    opening()
