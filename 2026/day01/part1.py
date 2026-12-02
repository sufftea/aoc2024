from collections import Counter
import math

with open("input.txt") as f:
    data = list(map(int, f.read().split("\n")[0:-1]))
    print(math.prod(list(map(lambda item: item[0],sorted(list(Counter(data).items()), key=lambda item: item[1])[:3]))))
