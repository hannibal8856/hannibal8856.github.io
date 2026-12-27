# 用法: shot.sh 場景檔名 資料夾 時間1 時間2 ... (兩個程序平行), 產生左眼拼圖
cd "$(dirname "$0")"; pg=$1; d=$2; shift 2; ts=("$@"); mkdir -p $d; a=();b=();i=0; for t in "${ts[@]}"; do rm -f $d/t$t.jpg; if ((i%2)); then b+=($t); else a+=($t); fi; i=$((i+1)); done
j(){ local IFS=,; echo "$*"; }
timeout 170 node render.js $pg 1920 1080 $d $(j "${a[@]}") 2>&1 | head -c 3500 & [ ${#b[@]} -gt 0 ] && timeout 170 node render.js $pg 1920 1080 $d $(j "${b[@]}") 2>&1 | head -c 1500 & wait
in=();fc="";n=${#ts[@]};c=$(( n>4?3:(n>1?2:1) ));i=0;lay="";for t in "${ts[@]}"; do in+=(-i $d/t$t.jpg); fc+="[$i]crop=960:1080:0:0,scale=700:-1[v$i];"; i=$((i+1)); done
for((i=0;i<n;i++));do fc+="[v$i]";done
for((i=0;i<n;i++));do x=$((i%c*700));y=$((i/c*788));lay+="${x}_${y}|";done
if ((n>1)); then ffmpeg -y -v error "${in[@]}" -filter_complex "${fc}xstack=inputs=$n:layout=${lay%|}:fill=black" $d/s.jpg; else ffmpeg -y -v error "${in[@]}" -vf "crop=960:1080:0:0" $d/s.jpg; fi
