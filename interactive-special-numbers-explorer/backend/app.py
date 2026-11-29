from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from math import isqrt, factorial, gcd
from functools import lru_cache

app = Flask(__name__)
CORS(
    app,
    resources={
        r"/api/*": {
            "origins": [
                "https://mkasture1963.github.io"
            ]
        }
    }
)
# Restrict browser origins after deployment; local development remains supported.
allowed_origin = os.environ.get("FRONTEND_ORIGIN", "").strip()
if allowed_origin:
    CORS(app, resources={r"/api/*": {"origins": [allowed_origin]}})
else:
    CORS(app, resources={r"/api/*": {"origins": ["http://127.0.0.1:5500", "http://localhost:5500", "http://127.0.0.1:5000", "http://localhost:5000"]}})
MAX_N = 10**12
MAX_GENERATE = 100_000

FAMILIES = {
 "prime":"Prime numbers","perfect":"Perfect numbers","abundant":"Abundant numbers",
 "deficient":"Deficient numbers","armstrong":"Armstrong / narcissistic numbers",
 "palindrome":"Palindrome numbers","triangular":"Triangular numbers","square":"Square numbers",
 "cube":"Cube numbers","fibonacci":"Fibonacci numbers","harshad":"Harshad / Niven numbers",
 "automorphic":"Automorphic numbers","happy":"Happy numbers","factorial":"Factorions",
 "kaprekar":"Kaprekar numbers","evil":"Evil numbers","odious":"Odious numbers",
 "powerful":"Powerful numbers","sphenic":"Sphenic numbers"
}

def digits(n): return [int(c) for c in str(n)]
def digit_sum(n): return sum(digits(n))
def prime(n):
    if n < 2: return False
    if n % 2 == 0: return n == 2
    if n % 3 == 0: return n == 3
    k=5
    while k*k<=n:
        if n%k==0 or n%(k+2)==0: return False
        k+=6
    return True

def factorize(n):
    if n==1:return "1"
    parts=[]; p=2
    while p*p<=n:
        if n%p==0:
            e=0
            while n%p==0:n//=p;e+=1
            parts.append(f"{p}^{e}" if e>1 else str(p))
        p=3 if p==2 else p+2
    if n>1:parts.append(str(n))
    return " × ".join(parts)

def divisors_sum_proper(n):
    if n==1:return 0
    total=1
    for p in range(2,isqrt(n)+1):
        if n%p==0:
            total+=p
            q=n//p
            if q!=p:total+=q
    return total

def phi(n):
    result=n;p=2;x=n
    while p*p<=x:
        if x%p==0:
            while x%p==0:x//=p
            result-=result//p
        p=3 if p==2 else p+2
    if x>1:result-=result//x
    return result

def is_square(n): return n>=0 and isqrt(n)**2==n
def is_cube(n):
    if n < 0:
        return False
    k = isqrt(n)
    # Integer binary search avoids floating-point cube-root boundary errors.
    lo, hi = 0, k + 2
    while lo <= hi:
        mid = (lo + hi) // 2
        value = mid * mid * mid
        if value == n:
            return True
        if value < n:
            lo = mid + 1
        else:
            hi = mid - 1
    return False
def is_triangular(n): return is_square(8*n+1)
def is_fibonacci(n):
    return n>=0 and (is_square(5*n*n+4) or is_square(5*n*n-4))
def is_happy(n):
    seen=set()
    while n!=1 and n not in seen:
        seen.add(n);n=sum(int(c)**2 for c in str(n))
    return n==1
def is_powerful(n):
    if n<1:return False
    for p in range(2,isqrt(n)+1):
        if n%p==0:
            if n%(p*p)!=0:return False
            while n%p==0:n//=p
    return n==1 # any residual prime has exponent one and violates powerfulness
def is_sphenic(n):
    factors=[];x=n;p=2
    while p*p<=x:
        if x%p==0:
            factors.append(p)
            while x%p==0:x//=p
        p=3 if p==2 else p+2
    if x>1:factors.append(x)
    return len(factors)==3 and len(set(factors))==3 and n==factors[0]*factors[1]*factors[2]

def test(n):
    ds=digits(n); s=digit_sum(n); proper=divisors_sum_proper(n)
    arm=sum(d**len(ds) for d in ds)==n
    fact=sum(factorial(d) for d in ds)==n
    sq=n*n; split=False
    # Kaprekar test: split square into two decimal parts, allowing leading zero in right part;
    # the split width is number of digits of n.
    width=len(str(n)); left,right=divmod(sq,10**width); split=(left+right==n and right>0)
    binary=bin(n).count("1")
    props={
      "prime":prime(n),"perfect":proper==n,"abundant":proper>n,"deficient":proper<n,
      "armstrong":arm,"palindrome":str(n)==str(n)[::-1],"triangular":is_triangular(n),
      "square":is_square(n),"cube":is_cube(n),"fibonacci":is_fibonacci(n),
      "harshad":s>0 and n%s==0,"automorphic":str(sq).endswith(str(n)),
      "happy":is_happy(n),"factorial":fact,"kaprekar":split,
      "evil":binary%2==0,"odious":binary%2==1,"powerful":is_powerful(n),
      "sphenic":is_sphenic(n)
    }
    return ds,s,proper,props

@app.get("/api/health")
def health(): return jsonify(status="ok",service="Special Number Explorer Python API")

@app.get("/api/catalog")
def catalog(): return jsonify(catalog=[{"id":k,"name":v} for k,v in FAMILIES.items()])

@app.get("/api/explore")
def explore():
    try:n=int(request.args.get("n","153"))
    except ValueError:return jsonify(error="Input must be an integer."),400
    if n<1 or n>MAX_N:return jsonify(error=f"Enter an integer from 1 to {MAX_N:,}."),400
    topic=request.args.get("topic","all")
    ds,s,proper,props=test(n)
    selected=list(props) if topic=="all" else [topic]
    if any(k not in props for k in selected):return jsonify(error="Unknown number family."),400
    insight=[
      {"label":"Decimal digit sum","value":s},
      {"label":"Number of digits","value":len(ds)},
      {"label":"Proper-divisor classification","value":"Perfect" if proper==n else ("Abundant" if proper>n else "Deficient")},
      {"label":"Prime factorization","value":factorize(n)},
      {"label":"Euler totient φ(n)","value":phi(n)},
      {"label":"Binary Hamming weight","value":bin(n).count("1")}
    ]
    return jsonify(number=n,digit_sum=s,digit_count=len(ds),factorization=factorize(n),
      proper_divisor_sum=proper,euler_phi=phi(n),
      properties=[{"id":k,"name":FAMILIES[k],"is_special":props[k]} for k in selected],
      insights=insight)

@app.get("/api/generate")
def generate():
    topic=request.args.get("topic","prime")
    try:limit=int(request.args.get("limit","500"))
    except ValueError:return jsonify(error="Limit must be an integer."),400
    if topic not in FAMILIES:return jsonify(error="Unknown family."),400
    if limit<10 or limit>MAX_GENERATE:return jsonify(error=f"Limit must be 10 to {MAX_GENERATE:,}."),400
    values=[]
    for n in range(1,limit+1):
        if test(n)[3][topic]:values.append(n)
    return jsonify(family=FAMILIES[topic],topic=topic,limit=limit,values=values)

if __name__=="__main__":
    app.run(host="127.0.0.1",port=5000,debug=True)
