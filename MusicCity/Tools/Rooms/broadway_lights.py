"""Light colours for each Broadway room, read by Tools/populate.py.
ground: house lights, bar side, far side, stage left, stage right, doorway, strength.
upstairs (address, floor): house lights, left, right, stage, corner, strength."""
ground={
'428':('ffc98c','ffb060','ffd9a0','ffd070','ff8a5a','ffb878',1.0),
'422':('ffc0dc','ff9ad8','ffd6b0','ff6ac8','c890ff','ffb0d8',.9),
'420':('ffb46a','ffa050','ffc88a','ff8a40','ffd08a','ffa860',.95),
'418':('ffd0a0','5fe8e0','ff8ac0','ff9a50','ff5aa8','ffc890',1.0),
'416B':('ffbe80','ffa858','ffcf98','ff7a4a','ffc070','ffb070',.95),
'412':('ffd29a','ffc070','ffb088','ffe6b8','ff5a50','ffc890',1.15),
'410':('fff1dc','fff4e4','fff0d8','fff4e4','fff0d8','fff1dc',.78),
'408':('ffd9a0','7affc0','ffc870','4affb0','ffc060','ffcf90',1.05),
'400':('ffa050','ff9040','ffb870','ff8a30','ffc070','ff9a50',1.15),
'421':('cfe4ff','ff7a70','6ac8ff','3ab0ff','ff5a60','d8ecff',1.05),
'419':('ffb890','ff6a40','ffd0a0','ff4a28','ff9a50','ffb080',1.0),
'411':('ffc282','ffb05a','ffa850','ffd070','ff8a48','ffbe80',1.45),
'409':('ffc4dc','ff8ac8','ffe0ea','ff4aa0','c88aff','ffc0dc',.9),
'401':('ffeccc','fff0d8','ffe2b8','ffe8c8','ffdca8','ffe8c4',1.2)}
upstairs={
('422',1):('f0ffe8','d8a0ff','c8ffd0','f0a0ff','ffe0c0',.62),('422',2):('ffc8e8','ff8ad0','ffd8b0','d080ff','ffb0e0',.95),
('412',1):('ffdcb0','a0c8ff','ffd090','ffe8c0','8ab0ff',.85),('412',2):('ffd8a0','ff7060','80b8ff','ffe0a0','ff90c0',1.0),
('410',1):('ffbc80','ffa860','ffb070','ff9850','ffc890',1.1),('410',2):('fff4e0','fff0d0','f4ffe8','fff4e0','ffecc8',.45),
('408',1):('ffc080','80d8b0','ffb060','90b8ff','ffb870',.85),
('400',1):('b080ff','5a80ff','ff50b0','c050ff','4a90ff',.95),('400',2):('ffb060','ff9040','ff8030','ffc080','ffa050',1.0),
('421',1):('e8ffe0','ffc080','c0ffd0','fff0c0','ffd8a0',1.15),('421',2):('ffe8c8','8ad0ff','ffd8a0','60c0ff','ffe0b8',.75),('421',3):('b8dcff','5ac0ff','ff7a80','80d0ff','ffffff',1.0),
('419',2):('fff0e0','ff8060','ffe8d0','ffd0b0','ffffff',1.2),('419',3):('ffa070','ff5030','ffb040','ff7040','ffc080',1.0),
('411',2):('fff4e4','fff0dc','fff4e8','ffeed8','fff0dc',.45),('411',3):('ffd8a0','50e0c0','ff90c0','ffc060','ffb080',1.1),
('409',1):('fff0d8','a0fff0','ffb0d0','ffe080','ff90b8',.8),('409',2):('ffc0e0','ff80c0','ffe0f0','ff60b0','c0a0ff',.7),
('401',1):('ffe4b8','ffd8a0','ffe0b0','d8ffd0','ffd8a0',.8),('401',2):('fff0d4','ffecc8','fff0d8','ffe0d0','ffecc8',.5)}
