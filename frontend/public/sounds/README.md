# Alert Sounds

## Required File

Place an alert sound file named `alert.mp3` in this directory.

The sound will be played when emergency alerts are triggered.

## Recommended Sound Characteristics

- **Duration:** 2-5 seconds
- **Volume:** Medium (the app sets volume to 80%)
- **Type:** Clear, attention-grabbing but not jarring
- **Format:** MP3 (for browser compatibility)

## Example Sources

Free alert sounds can be found at:
- https://freesound.org/
- https://mixkit.co/free-sound-effects/alert/
- https://pixabay.com/sound-effects/search/alert/

## Testing

Once the file is in place:
1. Go to Settings page
2. Ensure "Sound Alerts" is enabled
3. Click the "Test" button next to the sound setting
4. You should hear the alert sound

## Note

The application will gracefully handle the missing file and log a warning to the console if `alert.mp3` is not found.
