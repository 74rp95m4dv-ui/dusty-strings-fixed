"""Measurements in metres. Front of house looks along +Y toward the stage."""
# half width, half depth, height, stage front, stage half width, risers, stair centres, spawn Y
plans = {
    'palace': (14,21,14,9,10.5,6,8.3,-8.6),
    'rose': (7,10,5.8,5,5,3,4,-7),
    'blue': (8,11,6.6,5.5,6,4,4.8,-8),
    'stag': (9,12,7,6,7,4,5.7,-9),
    'queen': (7,14,5.6,8,5.6,3,4.5,-10),
}
# x, y, yaw (degrees from +Y), tilt, floor height, name
def views(name):
    w,d,h,front,half,n,s,spawn=plans[name]
    result=[(0,spawn,0,8 if name=='palace' else 3,0,'Main floor'),
            (1.45,front+1.95,180,-6,n*.16,'Stage')]
    if name=='palace':
        result.extend([(0,-10.64,0,-10,5.4,'Balcony'),(0,-19,0,3,0,'Lobby')])
    return result

def elevation(name,x,y,balcony=False):
    if balcony:return 5.4
    _,_,_,front,half,n,s,_=plans[name]
    if abs(x)<=half and y>=front:return n*.16
    if abs(abs(x)-s)<=.9 and front-n*.36<=y<front:
        return min(n,1+int((y-front+n*.36)/.36))*.16
    return 0.

def lights(name):
    w,d,h,front,half,n,s,spawn=plans[name]
    # position, colour, power, falloff radius
    if name=='palace':
        return [(0,10,7,'ffdea6',180,16),(-6,12,5,'ff4057',130,12),(6,12,5,'699aff',160,13),
                (0,-2,8,'ffce91',135,18),(-10,-2,4,'ff9351',52,11),(10,-2,4,'ff9351',52,11),
                (0,-13,10,'ffca88',110,13),(0,-17,4,'ffce96',75,12),(0,19,4,'91b5ff',35,9)]
    clubs={
    'rose':[(0,7,4.3,'ffd9c4',70,10),(-3.2,6.8,3.4,'ff4c79',50,8),(3.2,6.8,3.4,'ff7a9a',46,8),
            (0,-2.4,3.9,'ffc6a0',62,11),(0,-7,3.9,'ffc6a0',46,9),(-5,-2.6,2.7,'ff8a9a',26,7),(5.2,-3,2.7,'ffb08a',26,7)],
    'blue':[(0,7.4,5,'e6edff',84,11),(-3.8,7.4,4,'538bff',60,9),(3.8,7.4,4,'9a6bff',56,9),
            (0,-2.4,5.2,'a9c8ff',74,12),(0,-8,4.6,'ffcf9a',52,10),(-6,-3,2.9,'5f9aff',32,8),(5.8,-3,2.9,'ffc184',30,8)],
    'stag':[(0,8,5.4,'ffdfaa',92,12),(-4.4,8,4.2,'ff8032',56,9),(4.4,8,4.2,'ffb45a',56,9),
            (0,-1.6,4.1,'ffcb86',84,13),(0,-8.6,4.1,'ffcb86',62,11),(-6.6,-3,3,'ffb060',34,8),(6.6,-4,3.4,'ffc890',38,9)],
    'queen':[(0,10,4.4,'fff0cf',74,10),(-3.6,10.4,3.4,'54ced1',48,8),(3.6,10.4,3.4,'ff9a5a',46,8),
            (0,-1.8,3.5,'ffe0ae',44,10),(0,-6.6,3.5,'ffe0ae',42,10),(0,-11,3.5,'ffe0ae',30,9),(0,3.4,3.5,'ffe0ae',38,9)]}
    return clubs[name]
