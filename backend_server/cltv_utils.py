# cltv_utils.py
import math
import numpy as np # We'll need this for percentile calculations

def calculate_cltv(total_spent, visits, recency_days=0):
    """
    Calculates the Customer Lifetime Value.
    Recency_Days is how many days *since* their last visit.
    """
    if visits == 0 or total_spent == 0:
        return 0

    # Use log(1 + visits) to reward loyalty but with diminishing returns
    visit_factor = math.log(1 + visits)

    # Use (1 + recency_days / 30) to penalize if they haven't visited in a while
    # We add 1 to avoid division by zero if recency is 0.
    recency_factor = (1 + (recency_days / 30))

    cltv = (total_spent * visit_factor) / recency_factor

    return cltv

def get_customer_tier(cltv_score, all_cltv_scores):
    """
    Classifies a customer based on their percentile rank.
    This is much better than hard-coding values.
    """
    if not all_cltv_scores or cltv_score == 0:
        return "Low Value"

    # Use numpy to calculate percentiles
    # Top 10% (90th percentile) -> High Value
    # Top 40% (60th percentile) -> Medium Value
    # Bottom 60% -> Low Value

    p90 = np.percentile(all_cltv_scores, 90)
    p60 = np.percentile(all_cltv_scores, 60)

    if cltv_score >= p90:
        return "High Value"
    elif cltv_score >= p60:
        return "Medium Value"
    else:
        return "Low Value"