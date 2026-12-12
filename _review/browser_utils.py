"""Poll via protocol evaluation without disabling the application's CSP."""
from time import monotonic

def until(page, expression, arg=None):
    deadline = monotonic() + 7
    while monotonic() < deadline:
        if page.evaluate(expression, arg):
            return
        page.wait_for_timeout(50)
    raise AssertionError(expression)
