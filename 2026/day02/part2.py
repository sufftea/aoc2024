from collections import Counter

with open("input.txt") as f:
    debug_indices = {
        0: "r",
        1: "o",
        2: "y",
        3: "g",
        4: "b",
        5: "v",
    }
    indices = {
        "r": 0,
        "o": 1,
        "y": 2,
        "g": 3,
        "b": 4,
        "v": 5,
    }
    program = map(lambda instruction: indices[instruction], f.read()[:-1])


    c = Counter(program)
    print(c)

    

    last_index = 0
    total_distance = 0


    for _ in range(6):
        for furthest_instruction in [(last_index - i) % 6 for i in range(6)]:
            if c[furthest_instruction] > 0:
                print(f"furthest_instruction: {debug_indices[furthest_instruction]};\t repeat: {c[furthest_instruction]}")

                distance = (6 + furthest_instruction - last_index) % 6
                if distance == 0: distance = 6

                total_distance += distance
                total_distance += (c[furthest_instruction] - 1) * 6
                c[furthest_instruction] = 0
                last_index = furthest_instruction
    
    print(total_distance)

