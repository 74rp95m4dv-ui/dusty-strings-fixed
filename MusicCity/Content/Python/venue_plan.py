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
    accent={'blue':'538bff','rose':'ff4c79','stag':'ff8032','queen':'54ced1','palace':'fa3967'}[name]
    # position, colour, power, falloff radius
    if name=='palace':
        return [(0,10,7,'ffdea6',180,16),(-6,12,5,'ff4057',130,12),(6,12,5,'699aff',160,13),
                (0,-2,8,'ffce91',135,18),(-10,-2,4,'ff9351',52,11),(10,-2,4,'ff9351',52,11),
                (0,-13,10,'ffca88',110,13),(0,-17,4,'ffce96',75,12),(0,19,4,'91b5ff',35,9)]
    return [(0,front+1,h-.9,'ffdfaa',82,11),(-half*.66,front+2,3.6,accent,55,9),
            (half*.67,front+2,4,'7aaaff',54,9),(-w*.53,-2,3.7,'ffc184',44,10),
            (w*.59,-2,3.7,accent,40,10),(0,spawn,3.8,'ffd5a1',48,11)]
