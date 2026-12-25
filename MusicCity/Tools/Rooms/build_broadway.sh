#!/bin/bash
# Builds the Broadway fronts and all four room files side by side. Run from the MusicCity folder in Git Bash.
BL="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"
go(){ "$BL" -b --factory-startup --python-exit-code 1 --python Tools/Rooms/$1.py -- room=strip halls $2 $3 2>&1 | grep -E "^Suite_|^FRONT|Error" ; }
go broadway_fronts &
go broadway_inside name=BroadwayRooms1 only=428,422,420,418,416B &
go broadway_inside name=BroadwayRooms2 only=412,410,408 &
go broadway_inside name=BroadwayRooms3 only=400,421,419 &
go broadway_inside name=BroadwayRooms4 only=411,409,401 &
wait
