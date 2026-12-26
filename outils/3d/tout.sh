export T=2
g(){ v/bin/python "$@" 2>&1 | grep -iE 'error|Traceback|line ' ; true; }
( g toupie.py base 56; g toupie.py cuve 40 0,1,2,3,4,5,6,7,8,9; g toupie.py cuve 40 10,11,12,13,14,15,16,17,18,19; g blocs.py sep 0,1,2,3 ) &
( g toupie.py roue 56; for m in base bras avant roue tas; do g charg.py $m 56; done; g blocs.py sep 4,5,6,7,8,o ) &
wait; echo FINI
