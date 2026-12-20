"""Monotone cumulative credit allocation. Units are integer cents."""
from fractions import Fraction

def allocation(t, amount):
    total=t['total']
    if not 0<=amount<=total or total<=0:
        raise ValueError('Refund outside sale')
    weights=[t['gross']-t['discount'],t['vat'],t['service'],t['other']]
    if sum(weights)!=total or min(weights)<0:
        raise ValueError('Original receipt does not balance')
    shares=[amount*w//total for w in weights]
    # Allocate the remaining cents by highest averages, with stable tie order.
    while sum(shares)<amount:
        i=max(range(4),key=lambda j:Fraction(weights[j],shares[j]+1))
        shares[i]+=1
    net,vat,fee,other=shares
    discount=(2*amount*t['discount']+total)//(2*total)
    return dict(gross=net+discount,discount=discount,service=fee,vat=vat,other=other,total=amount)

def credit(t,previous,amount):
    before=allocation(t,previous)
    after=allocation(t,previous+amount)
    return {k:after[k]-v for k,v in before.items()}

def summary(s):
    cols=['gross','discount','vat','service','other','total']
    out={k:0 for k in cols}
    for sale in s['receipts']:
        for k in cols:out[k]+=sale['totals'][k]
    for r in s['refunds']:
        for k in cols:out[k]-=r['allocation'][k]
    return out
