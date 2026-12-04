from dataclasses import dataclass


# ===================================
# |  I just realized                |
# |  how I could've made this work  |
# |  with regular lists ...         |
# ===================================


@dataclass
class ListRoot:
    first: "Node | None" = None
    last: "Node | None" = None

    def append(self, value: int):
        if self.last is not None: 
            self.last.next = Node(value, self)
            self.last.next.prev = self.last
            self.last = self.last.next
        else:
            self.last = Node(value, self)
            self.first = self.last



@dataclass
class Node:
    value: int
    root: ListRoot
    prev: "Node | None" = None
    next: "Node | None" = None

    # returns [next]
    def remove_this(self) -> "Node | None":
        if self.prev is not None:
            self.prev.next = self.next
        if self.next is not None:
            self.next.prev = self.prev
        
        if self.root.first is self:
            self.root.first = self.next
        if self.root.last is self:
            self.root.last = self.prev

        return self.next
    

def check_length(length: int, barcode: str, curr_instruction: str, curr_instruction_pos: int) -> bool:
    if curr_instruction == "?": return True

    pos = curr_instruction_pos - length
    while pos >= 0:
        if barcode[pos] != curr_instruction and barcode[pos] != "?":
            return False
        pos -= length
    return True


with open("input.txt") as f:
    old_barcodes = f.read().split("\n")[:-1]

    # print(old_barcodes)


    minimal_cost = 0
    for barcode in old_barcodes:
        possible_lengths = ListRoot()
        for (instruction_i, instruction) in enumerate(barcode):
            test_length: "Node | None" = possible_lengths.first
            while test_length is not None:
                if not check_length(test_length.value, barcode, instruction, instruction_i):
                    test_length = test_length.remove_this()
                    continue;
                test_length = test_length.next

            possible_lengths.append(instruction_i + 1)

        if possible_lengths.first != None:
            minimal_cost += possible_lengths.first.value
            print(f"barcode: {barcode};\t minimal length: {possible_lengths.first.value}")
        else:
            print("Somehow no answer?")

    print(minimal_cost)


    



