def heap_permutation(nums):
    """
    使用Heap算法生成排列（迭代版）
    """
    n = len(nums)
    # 创建副本避免修改原列表
    arr = nums.copy()
    # 用于跟踪交换位置
    c = [0] * n
    result = [arr.copy()]
    
    i = 0
    while i < n:
        if c[i] < i:
            if i % 2 == 0:
                arr[0], arr[i] = arr[i], arr[0]
            else:
                arr[c[i]], arr[i] = arr[i], arr[c[i]]
            result.append(arr.copy())
            c[i] += 1
            i = 0
        else:
            c[i] = 0
            i += 1
    
    return result
lis=list(map(int,input().split()))
goal=len(lis)
init_ans=0
init_ans+=min(lis)
lis.pop(lis.index(min(lis)))
nums=[i for i in range(2,goal+1)]
permutations = heap_permutation(nums)
ans=10**9
for perm in permutations:
    ans1=0
    for i in range(goal-1):
        if lis[i]%perm[i]==0:
            ans1+=int(lis[i]/perm[i])
        else:
            ans1+=int(lis[i]/perm[i])+1
    if ans1<ans:
        ans=ans1
print(ans+init_ans)

        
