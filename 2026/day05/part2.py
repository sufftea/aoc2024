import sys
import math
from abc import abstractmethod
from os import access

class Button:
    @staticmethod
    def from_text(text: str) -> "Button":
        text = text.strip()[1:-1]

        if text[0] == "b":
            return Backspace()
        elif text[0] == "o":
            return Oct()
        elif text[0] == "/":
            return Div(int(text[1:]))
        elif text[0] == "*":
            return Mul(int(text[1:]))
        elif '-' in text:
            [old, new] = text.split('->')
            return Replace(int(old), int(new))
        else:
            return Append(int(text))

    @abstractmethod
    def apply(self, value: int) -> int:
        pass

class Mul(Button):
    def __init__(self, value: int):
        self.value = value

    def apply(self, value: int) -> int:
        return value * self.value

class Div(Button):
    def __init__(self, value: int):
        self.value = value

    def apply(self, value: int) -> int:
        return math.floor( value / self.value )


class Append(Button):
    def __init__(self, value: int):
        self.value = value

    def apply(self, value: int) -> int:
        return value * 10 + self.value

class Replace(Button):
    def __init__(self, old: int, new: int):
        self.old = old
        self.new = new

    def apply(self, value: int) -> int:
        new_value = 0
        power = 1
        while True:
            digit = value % 10

            if digit == self.old:
                new_value += self.new * power
            else:
                new_value += digit * power

            power *= 10
            value = math.floor(value / 10)
            if value == 0:
                break

        return new_value

class Oct(Button):
    def apply(self, value: int) -> int:
        new_value = 0
        power = 1
        while value > 0:
            digit = value % 8
            new_value += digit * power

            power *= 10
            value = math.floor(value / 8)

        return new_value


class Backspace(Button):
    def apply(self, value: int) -> int:
        return math.floor(value / 10);

def run(buttons: list[Button], visited_values: set[int] = set([0]), curr_value: int = 0):
    for button in buttons:
        new_value = button.apply(curr_value)

        if new_value > 9999 or new_value in visited_values:
            continue

        visited_values.add(new_value)
        run(buttons, visited_values, new_value)





sys.setrecursionlimit(10_000)
with open("input.txt") as f:
    buttons = list(map(lambda button_text: Button.from_text(button_text), f.read().split(' ')))


    accissible_values: set[int] = set()
    run(buttons, accissible_values)
    # print(sorted(list(accissible_values)))
    print(sum(accissible_values))


