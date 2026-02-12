import os

YOUNG_USER_LIMIT = float(os.getenv("YOUNG_USER_LIMIT", "2000"))
MID_AGE_LIMIT = float(os.getenv("MID_AGE_LIMIT", "5000"))
ELDER_USER_LIMIT = float(os.getenv("ELDER_USER_LIMIT", "10000"))

AGE_BRACKETS = {
    "young": {"max_age": 25, "limit": YOUNG_USER_LIMIT},
    "mid_age": {"min_age": 26, "max_age": 50, "limit": MID_AGE_LIMIT},
    "elder": {"min_age": 51, "limit": ELDER_USER_LIMIT}
}

def get_credit_limit_by_age(age: int) -> float:
    if age <= 25:
        return AGE_BRACKETS["young"]["limit"]
    elif 26 <= age <= 50:
        return AGE_BRACKETS["mid_age"]["limit"]
    else:
        return AGE_BRACKETS["elder"]["limit"]
















