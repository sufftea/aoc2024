with open("input.txt") as f:
    program = f.read()[:-1]

    indices = {
        "r": 0,
        "o": 1,
        "y": 2,
        "g": 3,
        "b": 4,
        "v": 5,
    }

    total_distance = 0
    last_index = 0
    for instruction in program:
        instruction_index = indices[instruction]
        distance = (6 + instruction_index - last_index) % 6
        if distance == 0: distance = 6
        print(f"instruction_index: {instruction_index};\t last_index: {last_index};\t distance: {distance}")
        total_distance += distance
        last_index = instruction_index

    print(total_distance)




