import{genNoise3 as a,genDetail as f}from"./skingen.js";self.onmessage=()=>{const e=a(),s=f();self.postMessage({noise:e,detail:s},[e.data.buffer,s.data.buffer])};
