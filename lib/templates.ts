export type Template = { id: string; title: string; cat: string; lang: string; desc: string; code: string };

export const TEMPLATES: Template[] = [
  { id: "c-hello", title: "C: إدخال وإخراج", cat: "أساسيات", lang: "c", desc: "قراءة رقمين وحساب المجموع والمتوسط.",
    code: `#include <stdio.h>

int main(void) {
    int a, b;
    printf("Enter two integers: ");
    if (scanf("%d %d", &a, &b) != 2) { a = 7; b = 3; }
    printf("sum = %d\\n", a + b);
    printf("average = %.2f\\n", (a + b) / 2.0);
    return 0;
}
` },
  { id: "cpp-vector", title: "C++: vector وفرز", cat: "أساسيات", lang: "cpp", desc: "قراءة أرقام وفرزها وطباعة الأكبر والأصغر.",
    code: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> v(n);
    for (int &x : v) cin >> x;
    sort(v.begin(), v.end());
    cout << "sorted:";
    for (int x : v) cout << ' ' << x;
    cout << "\\nmin = " << v.front() << ", max = " << v.back() << endl;
    return 0;
}
`  },
  { id: "py-basics", title: "Python: دوال وقوائم", cat: "أساسيات", lang: "python", desc: "دوال، list comprehension، وقراءة من الإدخال.",
    code: `def is_prime(n: int) -> bool:
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True


try:
    limit = int(input("limit: "))
except EOFError:
    limit = 30

primes = [n for n in range(limit + 1) if is_prime(n)]
print("primes up to", limit, "=>", primes)
print("count =", len(primes))
` },
  { id: "java-class", title: "Java: كلاس وكائنات", cat: "أساسيات", lang: "java", desc: "كلاس بسيط مع constructor وطريقة.",
    code: `public class Main {
    static class Motor {
        private final String name;
        private double rpm;

        Motor(String name, double rpm) { this.name = name; this.rpm = rpm; }

        double rps() { return rpm / 60.0; }

        @Override public String toString() { return name + " @ " + rpm + " rpm (" + String.format("%.2f", rps()) + " rps)"; }
    }

    public static void main(String[] args) {
        Motor m = new Motor("DC motor", 3000);
        System.out.println(m);
    }
}
` },
  { id: "js-arrays", title: "JavaScript: مصفوفات", cat: "أساسيات", lang: "javascript", desc: "map و filter و reduce.",
    code: `const readings = [12.1, 11.8, 13.4, 12.9, 40.2, 12.5];
const avg = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const cleaned = readings.filter((x) => x < 30);

console.log("average:", avg(readings).toFixed(2));
console.log("without outliers:", avg(cleaned).toFixed(2));
console.log("squared:", cleaned.map((x) => +(x * x).toFixed(1)));
` },
  { id: "cpp-linkedlist", title: "C++: قائمة مترابطة", cat: "هياكل بيانات", lang: "cpp", desc: "Linked list: إضافة وطباعة وعكس.",
    code: `#include <iostream>
using namespace std;

struct Node { int val; Node *next; };

void push_back(Node *&head, int v) {
    Node *n = new Node{v, nullptr};
    if (!head) { head = n; return; }
    Node *t = head;
    while (t->next) t = t->next;
    t->next = n;
}

Node *reverse(Node *head) {
    Node *prev = nullptr;
    while (head) { Node *nx = head->next; head->next = prev; prev = head; head = nx; }
    return prev;
}

void print(Node *h) { for (; h; h = h->next) cout << h->val << (h->next ? " -> " : "\\n"); }

void destroy(Node *h) { while (h) { Node *n = h->next; delete h; h = n; } }

int main() {
    Node *head = nullptr;
    for (int i = 1; i <= 5; i++) push_back(head, i * 10);
    print(head);
    head = reverse(head);
    print(head);
    destroy(head);
    return 0;
}
` },
  { id: "py-binary-search", title: "Python: البحث الثنائي", cat: "خوارزميات", lang: "python", desc: "Binary search مع اختبار بسيط.",
    code: `def binary_search(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1


data = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
for t in (23, 7, 91):
    print(f"search {t:>2} ->", binary_search(data, t))
` },
  { id: "cpp-oop", title: "C++: وراثة وتعدد أشكال", cat: "OOP", lang: "cpp", desc: "حساسات بكلاس أب وكلاسات أبناء.",
    code: `#include <iostream>
#include <memory>
#include <vector>
using namespace std;

class Sensor {
public:
    virtual ~Sensor() = default;
    virtual double read() const = 0;
    virtual const char *name() const = 0;
};

class Thermistor : public Sensor {
public:
    double read() const override { return 24.5; }
    const char *name() const override { return "Thermistor (C)"; }
};

class Ultrasonic : public Sensor {
public:
    double read() const override { return 58.0 * 0.034 / 2; }
    const char *name() const override { return "Ultrasonic (cm)"; }
};

int main() {
    vector<unique_ptr<Sensor>> sensors;
    sensors.push_back(make_unique<Thermistor>());
    sensors.push_back(make_unique<Ultrasonic>());
    for (const auto &s : sensors) cout << s->name() << ": " << s->read() << "\\n";
    return 0;
}
` },
  { id: "c-bits", title: "C: التعامل مع البتات", cat: "ميكاترونيكس", lang: "c", desc: "set / clear / toggle / test لبتات في مسجّل 8-bit.",
    code: `#include <stdint.h>
#include <stdio.h>

#define BIT(n)        (1u << (n))
#define SET_BIT(r, n)    ((r) |= BIT(n))
#define CLEAR_BIT(r, n)  ((r) &= (uint8_t)~BIT(n))
#define TOGGLE_BIT(r, n) ((r) ^= BIT(n))
#define TEST_BIT(r, n)   (((r) >> (n)) & 1u)

static void show(const char *label, uint8_t v) {
    printf("%-10s = 0x%02X  ", label, v);
    for (int i = 7; i >= 0; i--) putchar(TEST_BIT(v, i) ? '1' : '0');
    putchar('\\n');
}

int main(void) {
    uint8_t PORTB = 0x00;
    SET_BIT(PORTB, 0);    show("set bit0", PORTB);
    SET_BIT(PORTB, 5);    show("set bit5", PORTB);
    TOGGLE_BIT(PORTB, 0); show("toggle 0", PORTB);
    CLEAR_BIT(PORTB, 5);  show("clear 5", PORTB);
    printf("bit5 is %s\\n", TEST_BIT(PORTB, 5) ? "ON" : "OFF");
    return 0;
}
` },
  { id: "ino-blink", title: "Arduino: وميض LED", cat: "ميكاترونيكس", lang: "arduino", desc: "الأساس: pinMode و digitalWrite و delay مع Serial.",
    code: `const int LED = LED_BUILTIN;
int count = 0;

void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);
  Serial.println("Blink started");
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(500);
  digitalWrite(LED, LOW);
  delay(500);
  count++;
  Serial.print("blinks: ");
  Serial.println(count);
}
` },
  { id: "ino-pwm", title: "Arduino: PWM ودرجات السطوع", cat: "ميكاترونيكس", lang: "arduino", desc: "تقرأ حساس تمثيلي (A0) وتحوّله لـ PWM.",
    code: `const int SENSOR = A0;
const int LED = 9;

void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);
}

void loop() {
  int raw = analogRead(SENSOR);              // 0..1023
  int duty = map(raw, 0, 1023, 0, 255);      // 0..255
  analogWrite(LED, duty);
  float volts = raw * 5.0 / 1023.0;
  Serial.print("raw=");
  Serial.print(raw);
  Serial.print("  volts=");
  Serial.print(volts, 2);
  Serial.print("  duty=");
  Serial.println(duty);
  delay(250);
}
` },
  { id: "ino-ultrasonic", title: "Arduino: حساس مسافة (HC-SR04)", cat: "ميكاترونيكس", lang: "arduino", desc: "حساب المسافة من زمن الصدى، وتنبيه عند القرب.",
    code: `const int TRIG = 7;
const int ECHO = 8;
const int BUZZER = 6;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(BUZZER, OUTPUT);
}

float readDistanceCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long duration = pulseIn(ECHO, HIGH);   // microseconds
  return duration * 0.0343 / 2.0;        // speed of sound
}

void loop() {
  float d = readDistanceCm();
  Serial.print("distance = ");
  Serial.print(d, 1);
  Serial.println(" cm");
  digitalWrite(BUZZER, d < 20 ? HIGH : LOW);
  delay(300);
}
` },
  { id: "ino-state-machine", title: "Arduino: آلة حالات (إشارة مرور)", cat: "ميكاترونيكس", lang: "arduino", desc: "State machine بدون delay باستخدام millis().",
    code: `enum State { GREEN, YELLOW, RED };
State state = GREEN;
unsigned long lastChange = 0;

const int PIN_G = 4, PIN_Y = 3, PIN_R = 2;

unsigned long durationOf(State s) {
  switch (s) {
    case GREEN:  return 3000;
    case YELLOW: return 1000;
    default:     return 2500;
  }
}

void apply(State s) {
  digitalWrite(PIN_G, s == GREEN);
  digitalWrite(PIN_Y, s == YELLOW);
  digitalWrite(PIN_R, s == RED);
}

void setup() {
  Serial.begin(9600);
  pinMode(PIN_G, OUTPUT); pinMode(PIN_Y, OUTPUT); pinMode(PIN_R, OUTPUT);
  apply(state);
}

void loop() {
  if (millis() - lastChange >= durationOf(state)) {
    state = (State)((state + 1) % 3);
    lastChange = millis();
    apply(state);
    Serial.print("state -> ");
    Serial.println(state == GREEN ? "GREEN" : state == YELLOW ? "YELLOW" : "RED");
  }
  delay(100);   // محاكاة تقدّم الزمن
}
` },
  { id: "cpp-pid", title: "C++: متحكّم PID", cat: "ميكاترونيكس", lang: "cpp", desc: "محاكاة نظام من الدرجة الأولى مع PID.",
    code: `#include <cstdio>

struct PID {
    double kp, ki, kd;
    double integral = 0, prevErr = 0;
    double step(double setpoint, double measured, double dt) {
        double err = setpoint - measured;
        integral += err * dt;
        double deriv = (err - prevErr) / dt;
        prevErr = err;
        return kp * err + ki * integral + kd * deriv;
    }
};

int main() {
    PID pid{2.0, 1.0, 0.05};
    double y = 0.0;                  // process output (e.g. temperature)
    const double sp = 50.0, dt = 0.1, tau = 2.0;
    for (int i = 0; i <= 80; i++) {
        double u = pid.step(sp, y, dt);
        y += (-y + u) / tau * dt;    // first-order plant
        if (i % 10 == 0) std::printf("t=%4.1fs  u=%7.2f  y=%6.2f\\n", i * dt, u, y);
    }
    return 0;
}
` },
  { id: "py-filter", title: "Python: فلتر متوسط متحرك", cat: "ميكاترونيكس", lang: "python", desc: "تنعيم قراءات حساس مشوّشة.",
    code: `from collections import deque

def moving_average(samples, window=3):
    buf, out = deque(maxlen=window), []
    for s in samples:
        buf.append(s)
        out.append(sum(buf) / len(buf))
    return out


raw = [20.1, 20.4, 25.9, 20.2, 20.3, 19.8, 20.0, 31.5, 20.1]
smooth = moving_average(raw, window=3)
for r, s in zip(raw, smooth):
    print(f"raw={r:5.1f}   filtered={s:5.2f}")
` },
  { id: "html-page", title: "HTML: صفحة تفاعلية", cat: "ويب", lang: "html", desc: "صفحة فيها عدّاد بزرار (معاينة مباشرة).",
    code: `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    body { font-family: system-ui, sans-serif; display: grid; place-items: center; min-height: 100vh; margin: 0; background: #f4f6f8; }
    .card { background: #fff; padding: 24px 32px; border-radius: 14px; text-align: center; box-shadow: 0 2px 12px rgba(0,0,0,.08); }
    button { font-size: 1rem; padding: 10px 18px; border: 0; border-radius: 10px; background: #2f7f73; color: #fff; }
    #n { font-size: 3rem; margin: 8px 0 16px; }
  </style>
</head>
<body>
  <div class="card">
    <div id="n">0</div>
    <button id="b">زوّد</button>
  </div>
  <script>
    let n = 0;
    document.getElementById("b").onclick = () => { document.getElementById("n").textContent = ++n; };
  </script>
</body>
</html>
` },
];

export const TEMPLATE_CATS = Array.from(new Set(TEMPLATES.map((t) => t.cat)));
