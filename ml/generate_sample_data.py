"""
generate_sample_data.py
-----------------------
Generates a synthetic credit card fraud dataset for testing when the
real Kaggle dataset is not available. The synthetic data mimics the
statistical properties of the real dataset.

Usage:
    python ml/generate_sample_data.py
"""

import numpy as np
import pandas as pd
import os

OUTPUT_PATH = os.path.join(os.path.dirname(__file__), "..", "dataset", "creditcard.csv")
N_SAMPLES = 10000
FRAUD_RATE = 0.00172  # ~0.17% fraud as in real dataset (scaled for demo: 3%)
FRAUD_RATE_DEMO = 0.03


def generate_dataset(n_samples: int = N_SAMPLES, fraud_rate: float = FRAUD_RATE_DEMO, seed: int = 42):
    """
    Generate a synthetic credit card transaction dataset.
    
    Features:
    - Time: seconds elapsed since first transaction
    - Amount: transaction amount
    - V1-V28: PCA-transformed features (synthetic)
    - Class: 0 = Legitimate, 1 = Fraud
    """
    np.random.seed(seed)
    n_fraud = int(n_samples * fraud_rate)
    n_legit = n_samples - n_fraud

    print(f"Generating {n_samples:,} transactions ({n_fraud:,} fraud, {n_legit:,} legitimate)...")

    # Time — uniformly distributed over 48 hours
    time_legit = np.random.uniform(0, 172800, n_legit)
    time_fraud = np.random.uniform(0, 172800, n_fraud)

    # Amount
    amount_legit = np.abs(np.random.lognormal(mean=3.5, sigma=1.5, size=n_legit)).clip(0.5, 25000)
    amount_fraud = np.abs(np.random.lognormal(mean=5.0, sigma=1.8, size=n_fraud)).clip(1, 5000)

    # V1-V28 PCA features
    # Legitimate: centered around 0 with moderate spread
    V_legit = np.random.randn(n_legit, 28)
    # Fraud: different distribution with heavier tails and shifts
    V_fraud = np.random.randn(n_fraud, 28) * 1.5
    # Add known fraud patterns (shift in V1, V3, V4, V10, V11, V12, V14, V17)
    fraud_shift_cols = [0, 2, 3, 9, 10, 11, 13, 16]  # 0-indexed
    for col in fraud_shift_cols:
        V_fraud[:, col] += np.random.choice([-4, -3, 3, 4], size=n_fraud)

    # Combine
    V_combined = np.vstack([V_legit, V_fraud])
    time_combined = np.concatenate([time_legit, time_fraud])
    amount_combined = np.concatenate([amount_legit, amount_fraud])
    labels = np.concatenate([np.zeros(n_legit), np.ones(n_fraud)])

    # Build DataFrame
    cols = ["Time"] + [f"V{i}" for i in range(1, 29)] + ["Amount", "Class"]
    data = np.column_stack([time_combined, V_combined, amount_combined, labels])
    df = pd.DataFrame(data, columns=cols)
    df["Class"] = df["Class"].astype(int)

    # Shuffle
    df = df.sample(frac=1, random_state=seed).reset_index(drop=True)

    # Save
    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
    df.to_csv(OUTPUT_PATH, index=False)
    print(f"✅ Dataset saved to: {OUTPUT_PATH}")
    print(f"   Shape: {df.shape}")
    print(f"   Fraud: {df['Class'].sum()} ({df['Class'].mean()*100:.2f}%)")
    print(f"   Legitimate: {(df['Class'] == 0).sum()}")
    return df


if __name__ == "__main__":
    generate_dataset()
