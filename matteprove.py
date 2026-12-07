import math

def RadTilVinkel (V):
    print(f'radianen {V} er samme som {(V*180)/math.pi} grader')
    return (V*180)/math.pi
def VinkelTilRad (N):
    print(f'Vinkelen {N} er samme som {(N*math.pi)/180} radianer')
    return (N*math.pi)/180

RadTilVinkel(math.pi/4)

VinkelTilRad(90)
VinkelTilRad(36.9)
RadTilVinkel(0.963)