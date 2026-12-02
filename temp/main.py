

s = "f11"
t = "b23"

def foo(s, t):
    m = dict()
    used = set()

    for sc, tc in zip(s, t):
        if sc in m:
            if m[sc] != tc:
                return False
        else:
            if tc in used: 
                return False
            m[sc] = tc
            used.add(tc)

    
    
    return True


result = foo(t, s)
print(result)
