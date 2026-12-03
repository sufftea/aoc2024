def is_tree(pos: tuple[int, int], forest_map: list[str]) -> bool:
    if pos[0] < 0 or pos[1] >= len(forest_map):
        return False

    return forest_map[pos[1]][pos[0]] == "#"

def get_other_corners(a: tuple[int, int], b: tuple[int, int]) -> tuple[tuple[int, int], tuple[int, int]]:
    side_vector = (b[0] - a[0], b[1] - a[1])
    rotated_side_vector = (-side_vector[1], side_vector[0])

    return (
        (a[0] + rotated_side_vector[0], a[1] + rotated_side_vector[1]),
        (b[0] + rotated_side_vector[0], b[1] + rotated_side_vector[1]),
    )

with open("input.txt") as f:
    forest_map = f.read().split("\n")[:-1]

    nof_squares = 0
    first_corners: list[list[tuple[int, int]]] = []
    for (y, row) in enumerate(forest_map):
        first_corners.append([])
        for (x, cell) in enumerate(row):
            if not cell == "#":
                continue

            for first_corner_row in first_corners:
                for first_corner in first_corner_row:
                    if first_corner[0] >= x: break

                    other_corners = get_other_corners(first_corner, (x, y))

                    if is_tree(other_corners[0], forest_map) and is_tree(other_corners[1], forest_map):
                        nof_squares += 1

            first_corners[y].append((x, y))

    print(nof_squares)


