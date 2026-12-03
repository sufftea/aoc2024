def is_tree(x: int, y: int, forest_map: list[str]) -> bool:
    if y >= len(forest_map) or x >= len(forest_map[0]):
        return False

    return forest_map[y][x] == "#"

with open("input.txt") as f:
    forest_map = f.read().split("\n")[:-1]


    nof_squares = 0
    for (y, row) in enumerate(forest_map):
        # x value of the previous tree in the row
        first_corner_xs: list[int] = []

        for (x, cell) in enumerate(row):
            if not cell == "#":
                continue

            for (i, first_corner_x) in enumerate(first_corner_xs):
                side_length = x - first_corner_x
                if is_tree(first_corner_x, y + side_length, forest_map) and is_tree(x, y + side_length, forest_map):
                    nof_squares += 1

            first_corner_xs.append(x)

    print(nof_squares)


