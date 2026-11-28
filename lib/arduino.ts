// محاكي Arduino مبسّط: بيشغّل setup() ثم loop() عدد مرات، ويطبع Serial وحركة الأطراف مع الزمن.
export const SHIM = `#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <cmath>
#include <string>
#include <iostream>
#include <iomanip>
#include <sstream>
#include <type_traits>
typedef uint8_t byte; typedef bool boolean;
#define HIGH 1
#define LOW 0
#define INPUT 0
#define OUTPUT 1
#define INPUT_PULLUP 2
#define LED_BUILTIN 13
#define A0 14
#define A1 15
#define A2 16
#define A3 17
#define A4 18
#define A5 19
#define PI 3.14159265358979323846
#define DEC 10
#define HEX 16
#define OCT 8
#define BIN 2
#define F(x) x
#define PROGMEM
#define bitRead(v,b) (((v)>>(b))&1)
#define bitSet(v,b) ((v)|=(1UL<<(b)))
#define bitClear(v,b) ((v)&=~(1UL<<(b)))
#define _BV(b) (1UL<<(b))
#define lowByte(w) ((uint8_t)((w)&0xff))
#define highByte(w) ((uint8_t)(((w)>>8)&0xff))
#define radians(d) ((d)*0.017453292519943295)
#define degrees(r) ((r)*57.29577951308232)
#define sq(x) ((x)*(x))
#define constrain(a,lo,hi) ((a)<(lo)?(lo):((a)>(hi)?(hi):(a)))
static unsigned long __ms=0; static int __st[64]; static int __md[64]; static int __pwm[64];
inline void __ts(){ std::printf("[%6lu ms] ", __ms); }
inline void pinMode(int p,int m){ if(p<0||p>=64) return; __md[p]=m; if(m==INPUT_PULLUP) __st[p]=1; __ts(); std::printf("pin %d = %s\\n",p,m==OUTPUT?"OUTPUT":(m==INPUT_PULLUP?"INPUT_PULLUP":"INPUT")); }
inline void digitalWrite(int p,int v){ if(p<0||p>=64) return; v=v?1:0; if(__st[p]!=v){ __ts(); std::printf("pin %d -> %s\\n",p,v?"HIGH":"LOW"); } __st[p]=v; }
inline int digitalRead(int p){ return (p>=0&&p<64)?__st[p]:0; }
inline int analogRead(int p){ double v=512+400*std::sin(__ms/1000.0+p); return (int)v; }
inline void analogWrite(int p,int v){ if(p<0||p>=64) return; v=v<0?0:(v>255?255:v); if(__pwm[p]!=v){ __ts(); std::printf("pin %d PWM = %d (%d%%)\\n",p,v,(int)(v*100/255)); } __pwm[p]=v; }
inline void delay(unsigned long ms){ __ms+=ms; }
inline void delayMicroseconds(unsigned long us){ __ms+=us/1000; }
inline unsigned long millis(){ return __ms; }
inline unsigned long micros(){ return __ms*1000UL; }
inline unsigned long pulseIn(int,int,unsigned long=1000000UL){ return (unsigned long)(600+500*(1+std::sin(__ms/700.0))); }
inline void tone(int p,unsigned f,unsigned long d=0){ __ts(); std::printf("tone pin %d = %u Hz%s\\n",p,f,d?" (timed)":""); if(d) __ms+=0; }
inline void noTone(int p){ __ts(); std::printf("noTone pin %d\\n",p); }
inline long map(long x,long a,long b,long c,long d){ return (x-a)*(d-c)/(b-a)+c; }
template<class A,class B> inline typename std::common_type<A,B>::type min(A a,B b){ return a<b?a:b; }
template<class A,class B> inline typename std::common_type<A,B>::type max(A a,B b){ return a>b?a:b; }
template<class T> inline T abs(T x){ return x<0?-x:x; }
inline long random(long hi){ return hi>0?std::rand()%hi:0; }
inline long random(long lo,long hi){ return hi>lo?lo+std::rand()%(hi-lo):lo; }
inline void randomSeed(unsigned long s){ std::srand((unsigned)s); }
class String: public std::string {
 public:
  String():std::string(){} String(const char*s):std::string(s){} String(const std::string&s):std::string(s){} String(char c):std::string(1,c){}
  String(int v):std::string(std::to_string(v)){} String(long v):std::string(std::to_string(v)){} String(unsigned v):std::string(std::to_string(v)){} String(unsigned long v):std::string(std::to_string(v)){}
  String(double v,int d=2){ std::ostringstream o; o<<std::fixed<<std::setprecision(d)<<v; assign(o.str()); }
  int toInt() const { return std::atoi(c_str()); } double toFloat() const { return std::atof(c_str()); }
  int indexOf(char c) const { size_t p=find(c); return p==npos?-1:(int)p; }
  String substring(int a) const { return String(substr(a)); } String substring(int a,int b) const { return String(substr(a,b-a)); }
  void toUpperCase(){ for(auto&c:*this) c=(char)std::toupper(c); } void toLowerCase(){ for(auto&c:*this) c=(char)std::tolower(c); }
  bool equals(const String&o) const { return *this==o; }
};
struct __Serial {
  void begin(long){} void end(){} void flush(){}
  int available(){ return 0; } int read(){ return -1; } String readString(){ return String(); } long parseInt(){ return 0; }
  static std::string base(unsigned long long v,int b){ if(!v) return "0"; std::string s; while(v){ int d=v%b; s.insert(s.begin(),(char)(d<10?'0'+d:'A'+d-10)); v/=b; } return s; }
  void print(const char*s){ std::cout<<s; } void print(const std::string&s){ std::cout<<s; } void print(char c){ std::cout<<c; }
  void print(int v,int b=DEC){ if(b==DEC||v<0) std::cout<<v; else std::cout<<base((unsigned)v,b); }
  void print(unsigned v,int b=DEC){ if(b==DEC) std::cout<<v; else std::cout<<base(v,b); }
  void print(long v,int b=DEC){ if(b==DEC||v<0) std::cout<<v; else std::cout<<base((unsigned long)v,b); }
  void print(unsigned long v,int b=DEC){ if(b==DEC) std::cout<<v; else std::cout<<base(v,b); }
  void print(float v,int d=2){ print((double)v,d); }
  void print(double v,int d=2){ std::cout<<std::fixed<<std::setprecision(d)<<v<<std::defaultfloat; }
  void println(){ std::cout<<std::endl; }
  template<class T> void println(T v){ print(v); std::cout<<std::endl; }
  template<class T,class U> void println(T v,U u){ print(v,u); std::cout<<std::endl; }
  void write(int c){ std::cout<<(char)c; }
};
static __Serial Serial;
class Servo { int pin=-1, ang=0; public:
  void attach(int p){ pin=p; __ts(); std::printf("servo attach pin %d\\n",p); }
  void attach(int p,int,int){ attach(p); } void detach(){}
  void write(int a){ if(a!=ang){ __ts(); std::printf("servo pin %d -> %d deg\\n",pin,a); } ang=a; }
  int read(){ return ang; } };
`;

const STRIP = /^[ \t]*#[ \t]*include[ \t]*<(Arduino|Servo|Wire)\.h>[ \t]*$/gm;

export function wrapArduino(code: string, loops: number) {
  const n = Math.max(1, Math.min(200, Math.round(loops) || 5));
  return `${SHIM}\n${code.replace(STRIP, "//")}\nint main(){ std::cout<<"[محاكي] setup() ثم loop() x${n}\\n"; setup(); for(int __i=0;__i<${n};__i++) loop(); std::cout<<"[محاكي] انتهى بعد "<<__ms<<" ms من الزمن المحاكى\\n"; return 0; }\n`;
}
// عدد سطور الـ shim علشان نعدّل أرقام الأسطر في أخطاء المترجم
export const SHIM_LINES = SHIM.split("\n").length + 1 - 1;
