# Things I know we gotta represent for this to work

* Bullets fired by player

* The player
    * Their socket connection id.
    * PlayerConfig - static/semi static information about the player
        * Speed
        * maxHealth
        
    * PlayerData - Information about the player themselves
        * inventory
        * score
        * kills
        * deaths

    * Things to identify them (name, color)
    * Their current position
    * specific data: their score
    * Motion input from keyboard
        * The buttons they press
        * The direction they should be moving
        * The speed they should move at
    * motion input from mouse
        * I imagine mouse position will be used to aim bullets.