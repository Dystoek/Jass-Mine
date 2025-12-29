# 💕 For My Dearest Jasmin - Pixelated Romantic Game

A beautiful pixelated romantic game featuring Pratik and Jasmin's love story.

## 🎮 Features

- **6 Story Levels** - Journey through different pixelated worlds
- **Cursor-Driven Interaction** - Dynamic cursor changes based on proximity
- **Character Movement** - Click to move characters closer together
- **Multiple Endings** - Regular kiss ending + Secret ending with promise ring
- **Background Music** - Atmospheric music system (add your own music files)
- **Enhanced Particle Effects** - Stars, hearts, sparkles, petals, magic dust, and more
- **Ambient Particles** - Beautiful floating particles in every level
- **Fairy NPCs** - Magical fairies in the final level
- **Cinematic Camera** - Smooth zoom and transitions during romantic moments

## 🎵 Adding Background Music

To add background music to your game:

1. Create a `music` folder in the project directory
2. Add music files for each level:
   - `ambient_soft.mp3` - For startup and bridge levels
   - `magical.mp3` - For fairy town
   - `mysterious.mp3` - For castle level
   - `inspiring.mp3` - For sky level
   - `romantic.mp3` - For the final horizon level

3. Update `script.js` in the `updateMusicForLevel` function:
   ```javascript
   backgroundMusic.src = `music/${musicMap[level.environment]}.mp3`;
   ```

4. Recommended: Use royalty-free music from:
   - [Free Music Archive](https://freemusicarchive.org/)
   - [Incompetech](https://incompetech.com/music/)
   - [Bensound](https://www.bensound.com/)

## ✨ Particle Effects

The game includes multiple particle types:
- **Hearts** - Rotating pixel hearts
- **Stars** - Twinkling 4-pointed stars
- **Sparkles** - Gold sparkles with twinkle effect
- **Petals** - Pink falling petals
- **Magic Dust** - Floating magical particles
- **Glow** - Pulsing glow effects
- **Fairy Circle** - Orbiting golden particles

## 🎯 How to Play

1. Click "Start Our Story" to begin
2. Click anywhere to move characters
3. Watch the cursor change as characters get closer:
   - 👣 Move cursor - Far apart
   - ✨ Connect cursor - Getting close
   - 👁 Observe cursor - Very close
   - 💕 Kiss cursor - Ready to kiss!
4. In the final level, click when the heart cursor appears
5. For secret ending: Stay still for 10 seconds with camera zoomed

## 🚀 Running the Game

```bash
# Start local server
python3 -m http.server 8000

# Open in browser
http://localhost:8000
```

## 📝 Customization

- Edit dialogues in `script.js` → `levels` array
- Change character colors in drawing functions
- Adjust particle counts in `initAmbientParticles()`
- Modify cursor sensitivity in `updateCursor()`

## 💝 Made with Love

This game was created as a romantic gift, combining logic and magic in a pixelated world.

---

*"When logic meets magic, the journey becomes a story."*

