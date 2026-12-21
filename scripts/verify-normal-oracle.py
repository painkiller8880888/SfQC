"""Independent numerical verification using Python's libm erfc."""
import json
import math
import subprocess

program = """
import {normalCdf,normalSurvival,normalInterval} from './src/normal-distribution.mjs';
import {normalCandidates,normalCandidateAudit,generateNormalExercise} from './src/normal-exercises.mjs';
const types=['normal-z','normal-tail','normal-interval','normal-two-tail'];
const zs=Array.from({length:360},(_,i)=>i/100).concat([4,5,8,10,12,20,30,38]);
const values=zs.map(z=>[z,normalCdf(z),normalSurvival(z),normalInterval(-z,z)]);
const candidates=types.map(type=>({type,audit:normalCandidateAudit(type),items:normalCandidates(type).map((c,i)=>({...c,answer:generateNormalExercise(type,i+1).answers[0]}))}));
const figures=[];
for(const mu of [24,25,26]) for(const sd of [.2,.5,1]) for(let i=0;i<32;i++) for(let j=i;j<32;j++){
 const a=(Number((22.03+.19*i).toFixed(2))-mu)/sd,b=(Number((22.03+.19*j).toFixed(2))-mu)/sd;
 figures.push([a,b,normalInterval(a,b)]);
}
console.log(JSON.stringify({values,candidates,figures}));
"""
data = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", program], text=True))
def tail(z):
    return math.erfc(z / math.sqrt(2)) / 2
def cdf(z):
    return tail(-z)
def interval(a,b):
    return tail(a)-tail(b) if a >= 0 else cdf(b)-cdf(a)
def close(a,b):
    assert math.isclose(a,b,rel_tol=4e-12,abs_tol=3e-15), (a,b)
for z, p, q, mid in data["values"]:
    close(p,cdf(z))
    close(q,tail(z))
    close(mid,interval(-z,z))
    if z >= 5 and tail(z) > 0:
        assert math.isclose(q,tail(z),rel_tol=4e-12,abs_tol=1e-320), (z,q,tail(z))
for a,b,p in data["figures"]:
    close(p,interval(a,b))
for group in data["candidates"]:
    for item in group["items"]:
        a,b = item["a"],item["b"]
        kind=group["type"]
        if kind == "normal-z":
            expected=a
        elif kind == "normal-interval":
            expected=interval(a,b)
        elif kind == "normal-tail":
            expected=cdf(a)
        else:
            expected=tail(a)*(2 if kind == "normal-two-tail" else 1)
        # The approved candidate filter requires table and exact rounded values to agree.
        assert abs(float(item["answer"])-expected) <= .00005000001, (kind,item,expected)
    print(group["type"], group["audit"])
print("Verified",len(data["values"]),"CDF/tail states and",len(data["figures"]),"figure intervals")
