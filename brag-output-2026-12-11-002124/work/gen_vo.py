import os
import soundfile as sf
from kokoro_onnx import Kokoro

cache_dir = os.path.join(os.path.expanduser("~"), ".cache", "kokoro")
model_path = os.path.join(cache_dir, "kokoro-v1.0.onnx")
voices_path = os.path.join(cache_dir, "voices-v1.0.bin")

out_dir = r"e:\instant-ka\brag-output-2026-12-11-002124\composition\assets\vo"
os.makedirs(out_dir, exist_ok=True)

kokoro = Kokoro(model_path, voices_path)

lines = [
    ("1", "Forget three-hour marathons and four hundred page P.D.F.s. On the Instant K.A. home page, preview a free lesson and start your three-day trial."),
    ("2", "Inside the Student Dashboard, track mastery, notes, and streaks with a focus timer, then upgrade to V.I.P. Premium for full one-year access."),
    ("3", "Filter every 2026 lesson by month, exam topic, or saved bookmarks, and explore new courses launched by your faculty."),
    ("4", "Watch crisp H.D. video sprints, swipe mobile Slide E-Books, switch to commute audio mode, and download phone-watermarked notes."),
    ("5", "Lock every fact into memory with daily five-question quizzes, spaced-repetition flashcards, and the Word Rain arcade."),
    ("6", "Practice full timed mock tests for S.S.C., Railways, and U.P.S.C., spot weak topics fast, and share your scholar report."),
    ("7", "Revise from your Exam-Eve Cram Sheet, ask doubts anytime, and study across two devices with a G.S.T. invoice."),
    ("8", "Every tool for 2026 Current Affairs in one studio. Start your free trial at instantka dot com."),
]

for idx, text in lines:
    samples, sample_rate = kokoro.create(text, voice="af_heart", speed=1.08, lang="en-us")
    out_path = os.path.join(out_dir, f"vo-{idx}.wav")
    sf.write(out_path, samples, sample_rate)
    dur = len(samples) / float(sample_rate)
    print(f"vo-{idx}.wav: {dur:.2f}s")
