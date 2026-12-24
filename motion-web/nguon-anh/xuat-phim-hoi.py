"""python xuat-phim-hoi.py <phim gốc .mp4> — cắt phim hơi nước của mẫu Mỏi Đâu thành vòng lặp 12 giây.
Phim gốc 1080p tải từ link trong THIRD-PARTY-NOTICES.md, để ngoài repo. Giữ nguyên 1920 vì phim phủ kín màn đầu; phủ rất nhạt nên nén mạnh vẫn sạch.
Giây cuối hòa vào đoạn ngay trước khung đầu, nên chỗ nối của vòng lặp không giật."""
import os, subprocess, sys

RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bo-suu-tap', 'moi-dau', 'phim', 'hoi.mp4')
TU, DAI = 12, 12
loc = (f"[0:v]curves=all='0/0 .12/0 1/.82',fps=25,split[a][b];[a]trim=1:{DAI + 1},setpts=PTS-STARTPTS,settb=1/25[x];[b]trim=0:1,setpts=PTS-STARTPTS,settb=1/25[y];"
       f'[x][y]xfade=duration=1:offset={DAI - 1},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]')
os.makedirs(os.path.dirname(RA), exist_ok=True)
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', str(TU), '-t', str(DAI + 1.2), '-i', sys.argv[1], '-filter_complex', loc, '-map', '[v]', '-an',
                '-c:v', 'libx264', '-preset', 'medium', '-profile:v', 'high', '-crf', '33', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', RA], check=True)
print('hoi.mp4', os.path.getsize(RA) // 1000, 'KB')
