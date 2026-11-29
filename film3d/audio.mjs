// 36 sn'lik ses: yağmur (20-27 sn arası diner), uzak gök gürültüsü,
// karanlık ambiyans (La minör) -> umutlu ambiyans (La majör), başlıkta yumuşak çan.
import { execFileSync } from 'node:child_process';

const out = process.argv[2] || 'out/ses.wav';
const D = 36;
const pad = (freqs, vol) => freqs.map((f, i) => `${vol}*sin(2*PI*${f}*t)*(0.75+0.25*sin(2*PI*${0.11 + i * 0.07}*t+${i}))`).join('+');
const dark = pad([55, 110, 130.81, 164.81, 220.5], 0.05);
const bright = pad([55, 110, 138.59, 164.81, 220, 277.18, 329.63], 0.042);
const bell = '0.22*exp(-1.6*(t-31))*(sin(2*PI*659.25*t)+0.5*sin(2*PI*1318.5*t)+0.25*sin(2*PI*1977.8*t))*gte(t,31)';

execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error',
  '-f', 'lavfi', '-i', `anoisesrc=color=pink:amplitude=0.6:duration=${D}:seed=3`,
  '-f', 'lavfi', '-i', `anoisesrc=color=brown:amplitude=0.7:duration=${D}:seed=5`,
  '-f', 'lavfi', '-i', `aevalsrc='${dark}':s=44100:d=${D}`,
  '-f', 'lavfi', '-i', `aevalsrc='${bright}':s=44100:d=${D}`,
  '-f', 'lavfi', '-i', `aevalsrc='${bell}':s=44100:d=${D}`,
  '-f', 'lavfi', '-i', `anoisesrc=color=brown:amplitude=1:duration=${D}:seed=9`,
  '-filter_complex', [
    // yağmur: tam -> 20-27 sn arası söner
    `[0]highpass=f=1200,lowpass=f=7000,volume=0.28[r1]`,
    `[1]lowpass=f=500,volume=0.45[r2]`,
    `[r1][r2]amix=inputs=2:normalize=0,volume='if(lt(t,20),1,if(lt(t,27),1-(t-20)/7,0))':eval=frame[rain]`,
    // gök gürültüsü 2.2 sn ve 10.5 sn
    `[5]lowpass=f=120,volume='1.6*(exp(-0.9*abs(t-2.6))*gte(t,2.2)+0.6*exp(-1.1*abs(t-10.9))*gte(t,10.5))':eval=frame[thunder]`,
    `[2]lowpass=f=900,volume='if(lt(t,24),1,if(lt(t,29),1-(t-24)/5,0))':eval=frame[dark]`,
    `[3]lowpass=f=1600,volume='if(lt(t,24),0,if(lt(t,30),(t-24)/6,1))':eval=frame[bright]`,
    `[4]aecho=0.8:0.7:120|260:0.35|0.2[bell]`,
    `[rain][thunder][dark][bright][bell]amix=inputs=5:normalize=0,afade=t=in:d=1.5,afade=t=out:st=34.2:d=1.8,alimiter=limit=0.9[a]`,
  ].join(';'),
  '-map', '[a]', '-ac', '2', '-ar', '44100', '-t', String(D), '-c:a', 'pcm_s16le', out]);
console.log('✅ ses:', out);
