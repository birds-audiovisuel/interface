import numpy as np
import time
from rsk import *
from rsk.client import ClientError
#last_balls : Listes qui stockent les positions de la balle
#last_dts : Listes qui stockent les écarts de temps
#ball_deceleration : Constante de décélération de la balle
#ball_samples : Nombre de positions de la balle conservées pour calculer la vitesse de la balle

#FONCITON QUI CALCULE LA POSITION FUTURE DE LA BALLE EN FONCTION DE SA VITESSE ET DE SA DIRECTION PREDICITON 
def future_ball(last_balls,last_dts,ball_deceleration,ball_samples):    
        if len(last_balls) == ball_samples: 
            ball = last_balls[-1]
            old_ball = last_balls[0]
            ball_speed = (ball - old_ball) / (np.sum(last_dts)) #calcul moyeen de la vitesse de la balle sur les dernières positions
            speed = np.linalg.norm(ball_speed) #calcul de la norme de la vitesse
            
            if speed > 0.01:
                ball_direction = (ball_speed / speed) #calcul de la direction de la balle
                T = speed / ball_deceleration #calcul temps que la balle mettra pour s'arrêter
                return ball + (speed*T - 0.5*ball_deceleration*(T**2))*ball_direction, speed
            else:
                return ball, 0
        else:
            return None, 0


#CALCUL POSITION QUE DOIT PRENDRE LE ROBOT POUR ATTAQUER LA BALLE ET DESIGNE QUELLE EST LA CIBLE DE L'ATTAQUE (BUT OU PASSE)
def attack(robot, target='goal_blue', power=1.0, use_future_ball=True, ball_distance=0.15):
        global kick_ts 
        id = "%s_%d" % (robot.color, robot.number)
        #-COOLDOWN POUR LE KICK-
        if id not in kick_ts: 
            kick_ts[id] = 0
        can_kick = (time.time() - kick_ts[id]) > 3
        if not can_kick:
            ball_distance = 0.35

        #-CHOIX DE LA POSITION DE LA BALLE-
        if use_future_ball: #UTILISE FUTURE_BALL POUR PREDIRE LA POSITION DE LA BALLE
            ball, ball_speed = future_ball()

            if ball is not None and ball[0] < -constants.field_length/2: #UTILISE POSITION REELE DE LA BALLE
                ball = robot.ball()
                ball_speed = 0
        else:
            ball = robot.ball()
            ball_speed = 0


        #TIRER DANS LE BUT OU PASSE A UN COEQUIPIER
        if ball is not None: 
            if type(target) is str and target == 'goal_blue':
                target = np.array([-constants.field_length*0.65, 0.])
                
            elif type(target) is str and target == 'goal_green':
                target = np.array([constants.field_length*0.65, 0.])
            
            vector = target - ball
            orientation = np.arctan2(vector[1], vector[0])
            position = ball - vector * ball_distance /np.linalg.norm(vector)
            
            if robot.goto((position[0], position[1], orientation), wait=False) and ball_speed < 0.04 and can_kick:
                robot.control(0.25, 0, 0)
                time.sleep(0.5)
                robot.control(0, 0, 0)
                robot.kick(power)
                kick_ts[id] = time.time()
                return True

        return False