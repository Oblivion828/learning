class Node():
    def __init__(self, data):
        self.data = data
        self.next = None
def josephus_circle_solution(n,m):
    head = Node(1)
    prev = head
    for i in range(2,n+1):
        node = Node(i)
        prev.next = node
        prev = node
    prev.next = head
    #Game start
    if m == 1:
        return n
    current = head
    while current.next!=current:
        for i in range(m-2):
            current = current.next
        current.next = current.next.next
        current = current.next
    return current.data
while True:
    n,m = map(int,input().split())
    if n==0 and m==0:
        break
    else:
        print(josephus_circle_solution(n,m))



