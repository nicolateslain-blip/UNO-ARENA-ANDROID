from pathlib import Path

project = Path("UNO_ARENA_Android")
app_gradle = project / "app/build.gradle.kts"
voice_manager = project / "app/src/main/java/com/unoarena/app/data/VoiceChatManager.kt"

gradle_text = app_gradle.read_text(encoding="utf-8")
gradle_text = gradle_text.replace(
    'implementation(platform("com.google.firebase:firebase-bom:35.3.0"))',
    'implementation(platform("com.google.firebase:firebase-bom:33.7.0"))',
)
gradle_text = gradle_text.replace('versionCode = 1', 'versionCode = 2')
gradle_text = gradle_text.replace('versionName = "0.1.0"', 'versionName = "0.1.1"')
app_gradle.write_text(gradle_text, encoding="utf-8")

room_repository = project / "app/src/main/java/com/unoarena/app/data/RoomRepository.kt"
room_text = room_repository.read_text(encoding="utf-8")
room_text = room_text.replace(
    'root.child("rooms").child(code).child("chat")',
    'root.child("roomChats").child(code)',
)
room_repository.write_text(room_text, encoding="utf-8")

voice_text = voice_manager.read_text(encoding="utf-8")
voice_text = voice_text.replace(r"\n}", "}")
voice_manager.write_text(voice_text, encoding="utf-8")

if r"\n}" in voice_manager.read_text(encoding="utf-8"):
    raise SystemExit("VoiceChatManager.kt still contains the stray literal \\n token")

print("Prepared UNO ARENA v0.1.1 Android sources.")
