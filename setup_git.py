import subprocess
import os

CWD = os.path.dirname(os.path.abspath(__file__))

def run_cmd(cmd):
    print(f"Executing: {cmd}")
    res = subprocess.run(cmd, cwd=CWD, shell=True, capture_output=True, text=True)
    print(f"STDOUT: {res.stdout.strip()}")
    if res.stderr.strip():
        print(f"STDERR: {res.stderr.strip()}")
    print(f"Return Code: {res.returncode}\n")
    return res

def main():
    # Remove index.lock if present
    lock_file = os.path.join(CWD, ".git", "index.lock")
    if os.path.exists(lock_file):
        os.remove(lock_file)

    # 1. Git init
    run_cmd("git init")

    # 2. Configure default commit author if needed
    res = subprocess.run("git config user.name", cwd=CWD, shell=True, capture_output=True, text=True)
    if not res.stdout.strip():
        run_cmd('git config user.name "BisatiGiridhar"')
        run_cmd('git config user.email "bisatigiridhar@example.com"')

    # 3. Add files
    run_cmd("git add .")

    # 4. Commit
    run_cmd('git commit -m "Initial commit: FraudGuard AI Credit Card Fraud Detection System"')

    # 5. Rename branch to main
    run_cmd("git branch -M main")

    # 6. Remote config
    remote_url = "https://github.com/BisatiGiridhar/credit-card-fraud-.git"
    res_remote = subprocess.run("git remote get-url origin", cwd=CWD, shell=True, capture_output=True, text=True)
    if res_remote.returncode == 0:
        run_cmd(f"git remote set-url origin {remote_url}")
    else:
        run_cmd(f"git remote add origin {remote_url}")

    # 7. Try non-blocking push
    print("Local git setup complete! Attempting git push...")
    try:
        res_push = subprocess.run("git push -u origin main", cwd=CWD, shell=True, capture_output=True, text=True, timeout=15)
        print(f"Push STDOUT: {res_push.stdout.strip()}")
        print(f"Push STDERR: {res_push.stderr.strip()}")
    except subprocess.TimeoutExpired:
        print("NOTE: 'git push' timed out waiting for GitHub authentication credentials.")
        print("Please run 'git push -u origin main' in your terminal if prompted for your GitHub password/token.")

if __name__ == "__main__":
    main()
