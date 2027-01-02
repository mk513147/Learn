import type { Lesson } from '../types';
import { codeHas, found, printsLine } from './java-kit';

/**
 * Lessons for: java.collections, java.generics, java.equality, java.null-optional, java.exceptions-files.
 *
 * Written for complete beginners (docs/product/content-style-guide.md, "Java lessons").
 * npm run check:java runs every program here with a real JDK.
 */

/* ================================================================== */
/* java.collections                                                     */
/* ================================================================== */

const collections: Lesson = {
  estimatedMinutes: 65,
  objectives: [
    { id: 'o1', text: 'Choose between a List, a Set and a Map for a small job.' },
    { id: 'o2', text: 'Add, read and remove items, and predict what is left.' },
    { id: 'o3', text: 'Count things with a Map and `getOrDefault`.' },
    { id: 'o4', text: 'Explain why no program should rely on the order of a HashMap.' },
    { id: 'o5', text: 'Remove items from a list without breaking the loop.' },
  ],
  newTerms: [
    { term: 'collection', plain: 'An object that holds a group of other objects, and grows when you add more.' },
    { term: 'List', plain: 'A collection that keeps its items in order. Each item has a position, starting at 0.' },
    { term: 'Set', plain: 'A collection without duplicates. It is good at answering "is this one in here?".' },
    { term: 'Map', plain: 'A collection of pairs. You look up a value by its key.' },
    { term: 'key', plain: 'The thing you look up in a map, such as a name in a phone book. Each key appears once.' },
    { term: 'Integer', plain: 'The object form of an int. Collections need it, because they can only hold objects.' },
    { term: 'exception', plain: 'What Java calls a problem that stops a running program. It has a name and often a message.', concept: 'error-handling' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Three things at a school',
      intro: 'A school keeps groups of things in different ways. Each way answers a different question.',
      pairs: [
        { icon: '🚶', everyday: 'A line of children at the door: first, second, third', idea: 'A [[List]]: it keeps the order, and the same item may appear twice' },
        { icon: '🏅', everyday: 'A sash with badges: you have a badge or you do not', idea: 'A [[Set]]: each item is in it once at most' },
        { icon: '📒', everyday: 'A phone book: look up a name, find a number', idea: 'A [[Map]]: each [[key]] leads to one value' },
      ],
      limits: 'You can see a whole line of children at once. In code you ask for one item at a time, or you go through them all.',
    },
    {
      kind: 'text',
      heading: 'Why an array is not enough',
      body: 'A Java array has a fixed length. Make it with 3 places, and a fourth item never fits.\n\nA [[collection]] grows and shrinks while the program runs. Java comes with many of them. Three kinds do nearly all the work: List, Set and Map.\n\nThey live in `java.util`. In a full program you need an `import` line for each one, or `import java.util.*;` for all of them.',
    },
    {
      kind: 'code',
      heading: 'A list',
      language: 'java',
      code: `List<String> line = new ArrayList<>();
line.add("Ada");                       // put at the end
line.add("Ben");
System.out.println(line.get(0));       // Ada: positions start at 0
System.out.println(line.size());       // 2
System.out.println(line.contains("Ben")); // true
System.out.println(line);              // [Ada, Ben]`,
      caption: 'A list uses get(0) where an array uses [0], and size() where an array uses length.',
    },
    {
      kind: 'steps',
      heading: 'Reading the first line',
      steps: [
        { title: '`List<String>`', detail: 'Say "List of String". The type between `<` and `>` tells Java what may go in. Adding a number does not build.' },
        { title: '`new ArrayList<>()`', detail: 'Makes the object. List is an interface: it says what a list can do. ArrayList is a class that does it.' },
        { title: 'The empty `<>`', detail: 'Java copies the type from the left side, so you do not write it twice.' },
        { title: 'Why List on the left?', detail: 'The rest of your code then only counts on "some list". You can choose another kind later by changing one word.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'A line at the ice cream van',
      intro: 'Watch the positions change as people come and go.',
      language: 'java',
      code: `List<String> line = new ArrayList<>();
line.add("Ada");
line.add("Ben");
line.add(0, "Cleo");
System.out.println(line);
System.out.println(line.get(1));
String served = line.remove(0);
System.out.println(served + " is served, " + line.size() + " left");`,
      steps: [
        { line: 1, say: 'Make an empty list.', vars: { line: '[]' } },
        { line: 2, say: '`add` puts Ada at the end. She gets position 0.', vars: { line: '["Ada"]' } },
        { line: 3, say: 'Ben goes behind her, at position 1.', vars: { line: '["Ada", "Ben"]' } },
        { line: 4, say: 'With a position in front, `add` squeezes the item in there. Everybody else moves up one place.', vars: { line: '["Cleo", "Ada", "Ben"]' } },
        { line: 5, say: 'Java can print a whole list.', vars: { line: '["Cleo", "Ada", "Ben"]' }, out: '[Cleo, Ada, Ben]' },
        { line: 6, say: 'Position 1 is now Ada, not Ben.', vars: { line: '["Cleo", "Ada", "Ben"]' }, out: 'Ada' },
        { line: 7, say: '`remove(0)` takes the first item out and gives it back. The others move down one place.', vars: { line: '["Ada", "Ben"]', served: '"Cleo"' } },
        { line: 8, say: 'Two people are left.', vars: { line: '["Ada", "Ben"]', served: '"Cleo"' }, out: 'Cleo is served, 2 left' },
      ],
    },
    {
      kind: 'code',
      heading: 'Go through a list',
      language: 'java',
      code: `List<String> line = new ArrayList<>();
line.add("Ada");
line.add("Ben");

for (String name : line) {
    System.out.println("Hello, " + name);
}`,
      caption: 'This is the same loop that you used for an array. Read it as: for each name in line. It prints a hello for Ada and one for Ben.',
    },
    {
      kind: 'code',
      heading: 'Three more things a list can do',
      language: 'java',
      code: `List<String> line = new ArrayList<>();
System.out.println(line.isEmpty());   // true: nobody is in it
line.add("Ada");
line.add("Ben");
line.set(0, "Cleo");                  // Cleo takes the place of Ada
line.remove("Ben");                   // looks for Ben and takes him out
System.out.println(line);             // [Cleo]`,
      caption: 'add(0, ...) squeezes a new item in. set(0, ...) replaces the one that is there.',
    },
    {
      kind: 'code',
      heading: 'A whole list in one line',
      language: 'java',
      code: `List<String> days = List.of("Mon", "Tue");   // finished: it cannot change
List<String> plan = new ArrayList<>(days);   // a copy that can change
plan.add("Wed");
System.out.println(plan);   // [Mon, Tue, Wed]
System.out.println(days);   // [Mon, Tue]`,
      caption: 'Between the round brackets of new ArrayList<>(...) you may put another collection. Java copies its items into the new list.',
    },
    {
      kind: 'text',
      heading: 'int or Integer?',
      body: 'A collection holds objects, and an `int` is not an object. So `List<int>` does not build. You write `List<Integer>`.\n\n[[Integer]] is an object with one whole number inside. In the same way, `Double` goes with `double` and `Boolean` with `boolean`.\n\nJava changes one into the other for you. You can write `ages.add(9)` and `int first = ages.get(0)`.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'List.of cannot be changed',
      body: 'On a list from `List.of`, `add` and `remove` stop the program with an UnsupportedOperationException.\n\nThat is useful for things that must stay the same, such as the days of the week. `Set.of` and `Map.of` work in the same way.\n\nNeed to change it? Make a copy, as in the last example.',
    },
    {
      kind: 'code',
      heading: 'remove with a number',
      language: 'java',
      code: `List<Integer> lockers = new ArrayList<>(List.of(5, 3, 8, 9));
lockers.remove(3);                    // the item at position 3
System.out.println(lockers);          // [5, 3, 8]
lockers.remove(Integer.valueOf(3));   // the number 3 itself
System.out.println(lockers);          // [5, 8]`,
      caption: 'Integer.valueOf(3) makes an object with the number 3 inside.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'remove(3): the third what?',
      body: 'With an int, `remove` always means a **position**. With an object, it looks for the item itself.\n\nA list of text does not have this problem, because `names.remove("Ada")` can only mean one thing.',
    },
    {
      kind: 'code',
      heading: 'A set',
      language: 'java',
      code: `Set<String> badges = new HashSet<>();
System.out.println(badges.add("swimming")); // true: it is new
System.out.println(badges.add("swimming")); // false: already there
System.out.println(badges.size());          // 1
System.out.println(badges.contains("chess")); // false`,
      caption: 'A set has no positions, so there is no get(0). You ask whether something is in it, or you go through all of it.',
    },
    {
      kind: 'code',
      heading: 'A map',
      language: 'java',
      code: `Map<String, Integer> stock = new HashMap<>(); // from String to Integer
stock.put("pens", 12);
stock.put("pens", 10);                  // same key: the old value is replaced
System.out.println(stock.get("pens"));  // 10
System.out.println(stock.get("glue"));  // null: there is no such key
System.out.println(stock.getOrDefault("glue", 0)); // 0
System.out.println(stock.containsKey("glue"));     // false`,
      caption: 'getOrDefault gives back the value, or your second choice when the key is missing.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A missing key gives null',
      body: 'The line `int glue = stock.get("glue");` builds, but it stops the program when it runs.\n\nWhy? The key is missing, so `get` gives null: no object at all. An int must always hold a number, and null is not one.\n\n`getOrDefault("glue", 0)` always gives a number. That makes it the right tool for counting.',
    },
    {
      kind: 'trace',
      heading: 'Counting with a map',
      intro: 'Three children choose a drink. The map counts how often each drink was chosen.',
      language: 'java',
      code: `String[] choices = {"tea", "cocoa", "tea"};
Map<String, Integer> count = new TreeMap<>();
for (String drink : choices) {
    int before = count.getOrDefault(drink, 0);
    count.put(drink, before + 1);
}
for (String drink : count.keySet()) {
    System.out.println(drink + ": " + count.get(drink));
}`,
      steps: [
        { line: 1, say: 'The choices, in the order they were made.', vars: { choices: '["tea", "cocoa", "tea"]' } },
        { line: 2, say: 'An empty map. A TreeMap keeps its keys sorted.', vars: { choices: '["tea", "cocoa", "tea"]', count: '{}' } },
        { line: 4, say: 'First choice: tea. It is not in the map yet, so we get 0.', vars: { choices: '["tea", "cocoa", "tea"]', count: '{}', drink: '"tea"', before: '0' } },
        { line: 5, say: 'Store 0 + 1 under the key tea.', vars: { choices: '["tea", "cocoa", "tea"]', count: '{tea=1}', drink: '"tea"', before: '0' } },
        { line: 4, say: 'Second choice: cocoa. It is new too.', vars: { choices: '["tea", "cocoa", "tea"]', count: '{tea=1}', drink: '"cocoa"', before: '0' } },
        { line: 5, say: 'Now the map has two keys. Cocoa comes before tea in the alphabet.', vars: { choices: '["tea", "cocoa", "tea"]', count: '{cocoa=1, tea=1}', drink: '"cocoa"', before: '0' } },
        { line: 4, say: 'Tea again. This time the map answers 1.', vars: { choices: '["tea", "cocoa", "tea"]', count: '{cocoa=1, tea=1}', drink: '"tea"', before: '1' } },
        { line: 5, say: '`put` replaces the old 1 with 2.', vars: { choices: '["tea", "cocoa", "tea"]', count: '{cocoa=1, tea=2}', drink: '"tea"', before: '1' } },
        { line: 8, say: '`keySet()` gives all the keys, so the loop can look up each value. The first key is cocoa.', vars: { choices: '["tea", "cocoa", "tea"]', count: '{cocoa=1, tea=2}', drink: '"cocoa"' }, out: 'cocoa: 1' },
        { line: 8, say: 'Then tea.', vars: { choices: '["tea", "cocoa", "tea"]', count: '{cocoa=1, tea=2}', drink: '"tea"' }, out: 'tea: 2' },
      ],
    },
    {
      kind: 'text',
      heading: 'Which order do you get?',
      body: 'A HashMap and a HashSet are quick, but they have no order that you can count on. The items may come out in an order you did not expect. It can even change after you add one more.\n\nIf the order matters, pick another class:\n\n- `TreeMap` and `TreeSet` keep the keys or items **sorted**;\n- `LinkedHashMap` and `LinkedHashSet` keep the order in which you **added** them.\n\nOnly the word after `new` changes. The variable is still a `Map` or a `Set`.\n\nYou can also fill a set from a list. `new TreeSet<>(names)` copies the names, leaves out the duplicates and sorts them.',
    },
    {
      kind: 'code',
      heading: 'Do not remove inside the loop',
      language: 'java',
      code: `List<String> guests = new ArrayList<>(List.of("Ada", "Ben", "Cleo"));

// Wrong: for (String g : guests) { guests.remove(g); }
// Java stops with a ConcurrentModificationException.

List<String> staying = new ArrayList<>();
for (String g : guests) {
    if (!g.equals("Ben")) staying.add(g);
}
System.out.println(staying); // [Ada, Cleo]`,
      caption: 'The loop keeps its place in the list. If you take an item out, it loses that place. So collect the items you want to keep in a new list.',
    },
    {
      kind: 'code',
      heading: 'Or go through a copy',
      language: 'java',
      code: `List<Integer> ages = new ArrayList<>(List.of(4, 15, 20));

for (Integer age : new ArrayList<>(ages)) {   // the loop goes through a copy
    if (age > 10) {
        ages.remove(age);                     // the real list changes
    }
}
System.out.println(ages);   // [4]`,
      caption: 'age is an Integer here, so it is an object. That is why remove looks for the number itself and not for a position.',
    },
    {
      kind: 'summary',
      points: [
        'List keeps order, Set has no duplicates, Map finds a value by its key.',
        'Write the interface on the left and the class after new: List<String> names = new ArrayList<>().',
        'getOrDefault gives a second choice when a key is missing.',
        'Never count on the order of a HashMap or HashSet. Use the Tree or Linked ones when order matters.',
        'Do not add to or remove from a list while a for loop goes through it.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `List<int>`.', why: 'Collections hold objects, and an int is not an object.', fix: 'Write `List<Integer>`. Java changes int to Integer for you.' },
    { mistake: 'Putting the result of `map.get(key)` straight into an int.', why: 'When the key is missing, get gives null. Java cannot turn null into an int, so the program stops.', fix: 'Use `getOrDefault(key, 0)`, or ask `containsKey` first.' },
    { mistake: 'Trusting the order of a HashMap because it looked right once.', why: 'The order is an accident. More items or another version of Java can change it.', fix: 'Use a TreeMap or a LinkedHashMap when the order is shown to people.' },
  ],
  realWorld: [
    'A web shop keeps your basket in a List, and finds the price of each product in a Map.',
    'A newsletter program puts all addresses in a Set, so that nobody gets the same letter twice.',
    'Almost every Java class in a company project has a List or a Map somewhere inside.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'class-trip',
      title: 'Warm-Up: The Class Trip',
      brief: 'A class goes on a trip. Use one list, one set and one map, with one line of code for each job.',
      difficulty: 1,
      xp: 50,
      hints: [
        'A list and a set use `add`. A map uses `put`, with the key first and then the value.',
        'For job 2: `System.out.println("Children: " + bus.size());`.',
        'For job 3: `System.out.println("Chess: " + badges.contains("chess"));`.',
        'For job 5, the second choice comes after the key: `lunches.getOrDefault("pizza", 0)`.',
      ],
      starter: [{
        name: 'Main.java',
        source: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> bus = new ArrayList<>();
        bus.add("Mia");
        // 1. Add "Tom" at the end of the list.

        System.out.println("In the bus: " + bus);

        // 2. Print how many children are in the list. Use size().
        //    Children: 2

        Set<String> badges = new HashSet<>();
        badges.add("swimming");
        // 3. Ask the set whether it contains "chess", and print the answer.
        //    Chess: false

        Map<String, Integer> lunches = new HashMap<>();
        // 4. Put the key "soup" with the value 3 into the map.

        System.out.println("Lunches: " + lunches);

        // 5. Nobody ordered pizza. Print its number with getOrDefault.
        //    Pizza: 0
    }
}
`,
      }],
      solution: [{
        name: 'Main.java',
        source: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> bus = new ArrayList<>();
        bus.add("Mia");
        // 1. Add "Tom" at the end of the list.
        bus.add("Tom");
        System.out.println("In the bus: " + bus);

        // 2. Print how many children are in the list. Use size().
        //    Children: 2
        System.out.println("Children: " + bus.size());

        Set<String> badges = new HashSet<>();
        badges.add("swimming");
        // 3. Ask the set whether it contains "chess", and print the answer.
        //    Chess: false
        System.out.println("Chess: " + badges.contains("chess"));

        Map<String, Integer> lunches = new HashMap<>();
        // 4. Put the key "soup" with the value 3 into the map.
        lunches.put("soup", 3);
        System.out.println("Lunches: " + lunches);

        // 5. Nobody ordered pizza. Print its number with getOrDefault.
        //    Pizza: 0
        System.out.println("Pizza: " + lunches.getOrDefault("pizza", 0));
    }
}
`,
      }],
      tests: [
        { id: 't1', description: 'Tom is behind Mia in the list', assert: printsLine('In the bus:', 'In the bus: [Mia, Tom]') },
        { id: 't2', description: 'The program prints Children: 2, and the list does the counting', assert: `${printsLine('Children:', 'Children: 2')} && ${codeHas('Main.java', ['bus.size()'], 'bus.size() in your code', 'no bus.size()')}` },
        { id: 't3', description: 'The program prints Chess: false, and the set gives the answer', assert: `${printsLine('Chess:', 'Chess: false')} && ${codeHas('Main.java', ['badges.contains("chess")'], 'badges.contains("chess") in your code', 'no such question to the set')}` },
        { id: 't4', description: 'The map leads from soup to 3', assert: printsLine('Lunches:', 'Lunches: {soup=3}') },
        { id: 't5', description: 'The program prints Pizza: 0, and getOrDefault gives the 0', assert: `${printsLine('Pizza:', 'Pizza: 0')} && ${codeHas('Main.java', ['lunches.getOrDefault("pizza",0)'], 'lunches.getOrDefault("pizza", 0) in your code', 'no getOrDefault for pizza')}` },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'food-truck',
      title: 'The Food Truck',
      brief: 'Orders come in, and the cook works from the oldest to the newest. Finish the class that keeps track of them.',
      difficulty: 3,
      xp: 110,
      hints: [
        '`waiting.remove(0)` takes out the oldest order and gives it back. First ask `waiting.isEmpty()`.',
        'A new set can be filled in one go: `new TreeSet<>(waiting)`.',
        'For the counting, go through `waiting` and use `getOrDefault(dish, 0) + 1`, as in the lesson.',
      ],
      starter: [
        {
          name: 'Orders.java',
          source: `import java.util.*;

public class Orders {
    private final List<String> waiting = new ArrayList<>();

    // 1. Put the dish at the end of the waiting list.
    public void add(String dish) {
    }

    // 2. Take the oldest order out of the list and give it back.
    //    If nobody is waiting, give back "nothing to cook".
    public String next() {
        return "";
    }

    // 3. Give back the different dishes that are waiting, each one once.
    public Set<String> dishes() {
        return new TreeSet<>();
    }

    // 4. Give back how often each dish is waiting: taco=2, soup=1.
    public Map<String, Integer> counts() {
        return new TreeMap<>();
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Orders orders = new Orders();
        orders.add("taco");
        orders.add("soup");
        orders.add("taco");
        System.out.println("Dishes: " + orders.dishes());
        System.out.println("Counts: " + orders.counts());
        System.out.println("Cook now: " + orders.next());
        System.out.println("Counts: " + orders.counts());
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Orders.java',
          source: `import java.util.*;

public class Orders {
    private final List<String> waiting = new ArrayList<>();

    // 1. Put the dish at the end of the waiting list.
    public void add(String dish) {
        waiting.add(dish);
    }

    // 2. Take the oldest order out of the list and give it back.
    //    If nobody is waiting, give back "nothing to cook".
    public String next() {
        if (waiting.isEmpty()) {
            return "nothing to cook";
        }
        return waiting.remove(0);
    }

    // 3. Give back the different dishes that are waiting, each one once.
    public Set<String> dishes() {
        return new TreeSet<>(waiting);
    }

    // 4. Give back how often each dish is waiting: taco=2, soup=1.
    public Map<String, Integer> counts() {
        Map<String, Integer> result = new TreeMap<>();
        for (String dish : waiting) {
            result.put(dish, result.getOrDefault(dish, 0) + 1);
        }
        return result;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Orders orders = new Orders();
        orders.add("taco");
        orders.add("soup");
        orders.add("taco");
        System.out.println("Dishes: " + orders.dishes());
        System.out.println("Counts: " + orders.counts());
        System.out.println("Cook now: " + orders.next());
        System.out.println("Counts: " + orders.counts());
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'next gives back the oldest order first, and removes it', assert: '{ Orders o = new Orders(); o.add("wrap"); o.add("chips"); o.add("wrap"); return Check.same("wrap, chips, wrap", o.next() + ", " + o.next() + ", " + o.next()); }' },
        { id: 't2', description: 'next gives back "nothing to cook" when nobody is waiting', assert: '{ Orders o = new Orders(); if (!Check.same("nothing to cook", o.next())) return false; o.add("pie"); o.next(); return Check.same("nothing to cook", o.next()); }' },
        { id: 't3', description: 'dishes has each waiting dish once', assert: '{ Orders o = new Orders(); for (String d : List.of("pie", "wrap", "pie", "pie", "salad")) o.add(d); return Check.same(Set.of("pie", "wrap", "salad"), o.dishes()); }' },
        { id: 't4', description: 'counts says how often each dish is waiting', assert: '{ Orders o = new Orders(); for (String d : List.of("pie", "wrap", "pie", "pie", "salad")) o.add(d); return Check.same(Map.of("pie", 3, "wrap", 1, "salad", 1), o.counts()); }' },
        { id: 't5', description: 'An order that has been cooked is no longer counted', assert: '{ Orders o = new Orders(); for (String d : List.of("pie", "wrap", "pie")) o.add(d); o.next(); o.dishes(); o.counts(); return Check.same(Map.of("pie", 1, "wrap", 1), o.counts()); }' },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'java',
      id: 'pool-lockers',
      title: 'Bug Hunt: The Swimming Pool Lockers',
      brief: 'The desk of a swimming pool hands out lockers. Three methods are wrong. Run the program, read where it stops, and repair all three.',
      difficulty: 3,
      xp: 110,
      hints: [
        'Does `free.remove(number)` remove the locker with that number, or the item at that position?',
        'Go through a copy when you remove: `for (Integer n : new ArrayList<>(free))`.',
        'What does `visits.get(name)` give for somebody who comes for the first time?',
      ],
      starter: [
        {
          name: 'Lockers.java',
          source: `import java.util.*;

public class Lockers {
    private final List<Integer> free = new ArrayList<>();
    private final Map<String, Integer> visits = new HashMap<>();

    public Lockers(List<Integer> numbers) {
        free.addAll(numbers); // copies every number into the list
    }

    // Somebody takes the locker with this number, so it is no longer free.
    public void take(int number) {
        free.remove(number);
    }

    // The painters need all lockers with a number above this limit.
    public void closeAbove(int limit) {
        for (Integer n : free) {
            if (n > limit) free.remove(n);
        }
    }

    // Counts a visit and gives back how often this person has come.
    public int visit(String name) {
        int before = visits.get(name);
        visits.put(name, before + 1);
        return before + 1;
    }

    public List<Integer> free() {
        return free;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Lockers lockers = new Lockers(List.of(1, 2, 3, 4, 20, 21, 22));
        lockers.take(3);
        System.out.println("After taking 3: " + lockers.free());
        lockers.closeAbove(10);
        System.out.println("After closing: " + lockers.free());
        System.out.println("Visits of Mia: " + lockers.visit("Mia"));
        System.out.println("Visits of Mia: " + lockers.visit("Mia"));
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Lockers.java',
          source: `import java.util.*;

public class Lockers {
    private final List<Integer> free = new ArrayList<>();
    private final Map<String, Integer> visits = new HashMap<>();

    public Lockers(List<Integer> numbers) {
        free.addAll(numbers); // copies every number into the list
    }

    // Somebody takes the locker with this number, so it is no longer free.
    public void take(int number) {
        free.remove(Integer.valueOf(number));
    }

    // The painters need all lockers with a number above this limit.
    public void closeAbove(int limit) {
        for (Integer n : new ArrayList<>(free)) {
            if (n > limit) free.remove(n);
        }
    }

    // Counts a visit and gives back how often this person has come.
    public int visit(String name) {
        int before = visits.getOrDefault(name, 0);
        visits.put(name, before + 1);
        return before + 1;
    }

    public List<Integer> free() {
        return free;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Lockers lockers = new Lockers(List.of(1, 2, 3, 4, 20, 21, 22));
        lockers.take(3);
        System.out.println("After taking 3: " + lockers.free());
        lockers.closeAbove(10);
        System.out.println("After closing: " + lockers.free());
        System.out.println("Visits of Mia: " + lockers.visit("Mia"));
        System.out.println("Visits of Mia: " + lockers.visit("Mia"));
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'take(3) removes locker number 3 and no other', assert: '{ Lockers l = new Lockers(List.of(1, 2, 3, 4, 5)); l.take(3); return Check.same(List.of(1, 2, 4, 5), l.free()); }' },
        { id: 't2', description: 'take works for a high number too', assert: '{ Lockers l = new Lockers(List.of(7, 150, 8)); l.take(150); return Check.same(List.of(7, 8), l.free()); }' },
        { id: 't3', description: 'closeAbove removes every locker above the limit, and keeps the limit itself', assert: '{ Lockers l = new Lockers(List.of(30, 5, 31, 32, 10, 33)); l.closeAbove(10); return Check.same(List.of(5, 10), l.free()); }' },
        { id: 't4', description: 'closeAbove misses no locker, even when the last two must go', assert: '{ Lockers l = new Lockers(List.of(1, 9, 20)); l.closeAbove(5); return Check.same(List.of(1), l.free()); }' },
        { id: 't5', description: 'visit counts from 1, for each person apart', assert: '{ Lockers l = new Lockers(List.of(1)); String s = l.visit("Mia") + " " + l.visit("Mia") + " " + l.visit("Tom") + " " + l.visit("Mia"); return Check.same("1 2 1 3", s); }' },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'There were three mistakes:\n\n- `free.remove(number)` with an int removes by position. `Integer.valueOf(number)` makes it look for the number itself.\n- `closeAbove` changed the list while the loop was going through it. A loop over a copy is safe.\n- `visits.get(name)` gives null on a first visit, and null cannot become an int. `getOrDefault(name, 0)` starts the count at 0.',
    },
    {
      kind: 'match',
      id: 'which-container',
      title: 'List, Set or Map?',
      brief: 'Drop each job on the collection that fits it best.',
      difficulty: 2,
      xp: 60,
      hints: ['Does the order or a position matter? Think of a List.', 'Do you look something up by a name or number? Think of a Map.'],
      targets: [
        { id: 'list', label: 'List', detail: 'In order, may repeat' },
        { id: 'set', label: 'Set', detail: 'Each item once' },
        { id: 'map', label: 'Map', detail: 'From a key to a value' },
      ],
      cards: [
        { id: 'c1', label: 'The price of each product', targetId: 'map', wrongFeedback: 'You look up a price by the name of the product. That is a key and a value.' },
        { id: 'c2', label: 'The songs of a playlist, some of them twice', targetId: 'list', wrongFeedback: 'The order counts, and a song may repeat.' },
        { id: 'c3', label: 'The countries a person has visited, never mind how often', targetId: 'set', wrongFeedback: 'You only want to know whether a country is in it.' },
        { id: 'c4', label: 'How often each word appears in a text', targetId: 'map', wrongFeedback: 'Each word leads to a number, so the word is a key.' },
        { id: 'c5', label: 'The steps of a recipe', targetId: 'list', wrongFeedback: 'The first step must stay first.' },
        { id: 'c6', label: 'The ticket codes that were already used at the door', targetId: 'set', wrongFeedback: 'The question is "was this code used?". A set answers that quickly.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Lists, Sets and Maps',
      brief: 'Run small pieces of code in your head, and pick the right collection.',
      difficulty: 3,
      xp: 90,
      hints: ['Positions start at 0.', 'With an int, remove uses the position.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `List<String> days = new ArrayList<>(List.of("Mon", "Tue", "Wed"));
days.remove(0);
days.add("Thu");
System.out.println(days.get(1));`,
          accept: ['Wed'], explanation: 'After `remove(0)` the list is Tue, Wed. Thu goes to the end. Position 1 is Wed.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `List<Integer> numbers = new ArrayList<>(List.of(5, 1, 8));
numbers.remove(1);
System.out.println(numbers);`,
          options: [
            { id: 'a', text: '[5, 1, 8]', feedback: 'remove did change the list.' },
            { id: 'b', text: '[1, 8]', feedback: 'That would be `remove(0)`: positions start at 0.' },
            { id: 'c', text: '[5, 8]' },
          ],
          correct: ['c'], explanation: 'An int means a position. Position 1 holds the number 1 here, so the 1 goes away.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `Map<String, Integer> points = new HashMap<>();
points.put("red", 4);
points.put("blue", 2);
points.put("red", 7);
System.out.println(points.size() + " " + points.getOrDefault("green", 1));`,
          accept: ['2 1'], explanation: 'The second `put` for red replaces the 4, so there are two keys. Green is missing, so you get the second choice, 1.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept', prompt: 'You print the names in a HashSet, and they come out in a strange order. What is going on?',
          options: [
            { id: 'a', text: 'The set is broken and must be made again', feedback: 'Nothing is broken. A new one behaves in the same way.' },
            { id: 'b', text: 'A HashSet has no order that you can count on' },
            { id: 'c', text: 'The names are sorted by their length', feedback: 'There is no rule that you can count on.' },
          ],
          correct: ['b'], explanation: 'Take a TreeSet for sorted items, or a LinkedHashSet for the order in which you added them.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading', prompt: 'What is wrong with this code?', codeLanguage: 'java',
          code: `List<String> colours = List.of("red", "green");
colours.add("blue");`,
          options: [
            { id: 'a', text: 'It must say `new ArrayList<>()` on the left side', feedback: 'The left side is the type of the variable. List is right there.' },
            { id: 'b', text: 'Nothing: the list now has three colours', feedback: 'It builds, but it stops when it runs.' },
            { id: 'c', text: 'A list made with List.of cannot be changed, so the program stops' },
          ],
          correct: ['c'], explanation: 'Make a copy that can change: `new ArrayList<>(List.of("red", "green"))`.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept', prompt: 'Why do people write `List<String> a = new ArrayList<>();` with List on the left?',
          options: [
            { id: 'a', text: 'The rest of the code then works with any kind of list' },
            { id: 'b', text: 'ArrayList on the left does not build', feedback: 'It does build. It only ties your code to one kind of list.' },
            { id: 'c', text: 'It makes the list impossible to change', feedback: 'You can still add and remove. The object is an ArrayList.' },
          ],
          correct: ['a'], explanation: 'The interface says what you need. The class after new says how it is done.',
        },
      ],
    },
  ],
  masteryRequires: ['food-truck', 'quiz'],
};

/* ================================================================== */
/* java.generics                                                        */
/* ================================================================== */

const generics: Lesson = {
  estimatedMinutes: 60,
  objectives: [
    { id: 'o1', text: 'Explain what goes wrong when a class holds an Object.' },
    { id: 'o2', text: 'Write a class with a type parameter, such as `Box<T>`.' },
    { id: 'o3', text: 'Write a method that works for a list of any type.' },
    { id: 'o4', text: 'Say what `<T extends Priced>` allows.' },
    { id: 'o5', text: 'Read the message you get when two types do not fit.' },
  ],
  newTerms: [
    { term: 'Object', plain: 'The most general type in Java. A variable of type Object can hold any object at all.' },
    { term: 'generic class', plain: 'A class with a blank for a type. You fill in the blank when you use the class.' },
    { term: 'type parameter', plain: 'The name of that blank, written between < and >. Most people call it T, for type.' },
    { term: 'bound', plain: 'A limit on what may fill the blank, such as "only things that have a price".' },
    { term: 'exception', plain: 'What Java calls a problem that stops a running program.', concept: 'error-handling' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Boxes on moving day',
      intro: 'You move to a new house and pack everything into boxes. They are all the same kind of box.',
      pairs: [
        { icon: '📦', everyday: 'A box without a label: you must open it and guess', idea: 'A class that holds an [[Object]]: anything goes in, and nobody knows what comes out' },
        { icon: '🏷️', everyday: 'The empty label on every new box', idea: 'The [[type parameter]] T: a blank for a type' },
        { icon: '✍️', everyday: 'Writing "books" on the label', idea: 'Writing `Box<Book>`: now the blank is filled in' },
        { icon: '🧐', everyday: 'A helper who stops you from putting a lamp in the books box', idea: 'The compiler: it checks every use of the box' },
      ],
      limits: 'You can cross out the label of a real box. A `Box<Book>` stays a box for books.',
    },
    {
      kind: 'text',
      heading: 'The problem: one box for everything',
      body: 'Say you want a class that keeps one thing. Today it is a name, tomorrow a number.\n\nYou could write a TextBox, a NumberBox and a DogBox. The three would be the same, apart from one word.\n\nOr you could use the type [[Object]]. Every object fits in it. That works, but Java then forgets what is inside. You have to say it again with a cast each time. If you are wrong, the program stops while it runs.',
    },
    {
      kind: 'trace',
      heading: 'A cast that goes wrong',
      intro: 'This program builds without a complaint. Watch what happens at the end.',
      language: 'java',
      code: `class AnyBox {
    Object item;
}
AnyBox box = new AnyBox();
box.item = "a letter";
String text = (String) box.item;
System.out.println(text);
box.item = 42;
String next = (String) box.item;
System.out.println(next);`,
      steps: [
        { line: 4, say: 'Make a box that can hold anything.', vars: { 'box.item': 'null' } },
        { line: 5, say: 'Put some text in it.', vars: { 'box.item': '"a letter"' } },
        { line: 6, say: 'Java only knows that an Object comes out. The cast says: trust me, this is a String.', vars: { 'box.item': '"a letter"', text: '"a letter"' } },
        { line: 7, say: 'It was true, so all is well.', vars: { 'box.item': '"a letter"', text: '"a letter"' }, out: 'a letter' },
        { line: 8, say: 'Now a number goes into the same box. Java allows it.', vars: { 'box.item': '42', text: '"a letter"' } },
        { line: 9, say: 'The cast is not true this time. The program stops, and line 10 never runs.', vars: { 'box.item': '42', text: '"a letter"' }, out: 'Exception in thread "main" java.lang.ClassCastException: class java.lang.Integer cannot be cast to class java.lang.String (java.lang.Integer and java.lang.String are in module java.base of loader \'bootstrap\')' },
      ],
    },
    {
      kind: 'code',
      heading: 'A class with a blank',
      language: 'java',
      code: `class Box<T> {
    private T item;

    Box(T item) {
        this.item = item;
    }

    T open() {
        return item;
    }
}`,
      caption: 'T stands for a type that is not chosen yet. The field, the constructor and the method all use the same T.',
    },
    {
      kind: 'text',
      heading: 'Filling in the blank',
      body: 'This is a [[generic class]]. You fill in the blank when you use it: `Box<String>` or `Box<Integer>`.\n\nYou have done that before. `List<String>` is the generic class of the last lesson with its blank filled in. `Map<String, Integer>` has two blanks.\n\nAs with lists, only object types fit. So write `Box<Integer>`, not `Box<int>`.',
    },
    {
      kind: 'pipeline',
      heading: 'What Java makes of Box<String>',
      intro: 'Read the class again, each time with the blank filled in.',
      stages: [
        { name: 'The class has a blank', detail: 'On its own, T means nothing. It waits for a type.', view: 'class Box<T>\n  T item\n  T open()' },
        { name: 'You write a type', detail: 'This variable is a box for a String.', view: 'Box<String> note' },
        { name: 'The compiler fills in the blank', detail: 'For this variable, it reads String wherever the class says T.', view: 'Box<String>\n  String item\n  String open()' },
        { name: 'It checks every use', detail: 'Text goes in and text comes out. A number is refused before the program starts.', view: 'new Box<String>("hi")   ok\nnew Box<String>(42)     refused' },
      ],
    },
    {
      kind: 'trace',
      heading: 'One class, two types',
      intro: 'The same Box class holds text and a number. No cast is needed.',
      language: 'java',
      code: `class Box<T> {
    private T item;
    Box(T item) { this.item = item; }
    T open() { return item; }
}
Box<String> note = new Box<>("Feed the cat");
Box<Integer> year = new Box<>(1999);
String text = note.open();
int later = year.open() + 1;
System.out.println(text.length());
System.out.println(later);`,
      steps: [
        { line: 6, say: 'Fill in String. Java copies it into the empty `<>` on the right.', vars: { note: 'Box("Feed the cat")' } },
        { line: 7, say: 'A second box, now with Integer.', vars: { note: 'Box("Feed the cat")', year: 'Box(1999)' } },
        { line: 8, say: 'Java knows that a String comes out of this box.', vars: { note: 'Box("Feed the cat")', year: 'Box(1999)', text: '"Feed the cat"' } },
        { line: 9, say: 'And an Integer comes out of that one, so you can add 1.', vars: { note: 'Box("Feed the cat")', year: 'Box(1999)', text: '"Feed the cat"', later: '2000' } },
        { line: 10, say: 'The text has 12 characters.', vars: { note: 'Box("Feed the cat")', year: 'Box(1999)', text: '"Feed the cat"', later: '2000' }, out: '12' },
        { line: 11, say: 'Print the number.', vars: { note: 'Box("Feed the cat")', year: 'Box(1999)', text: '"Feed the cat"', later: '2000' }, out: '2000' },
      ],
    },
    {
      kind: 'code',
      heading: 'A class with two blanks',
      language: 'java',
      code: `class Pair<A, B> {
    A left;
    B right;

    Pair(A left, B right) {
        this.left = left;
        this.right = right;
    }

    Pair<B, A> swap() {                      // the two types change places
        return new Pair<>(right, left);
    }
}

Pair<String, Integer> shoe = new Pair<>("boot", 42);
System.out.println(shoe.left + " " + shoe.right);   // boot 42
Pair<Integer, String> turned = shoe.swap();
System.out.println(turned.left + " " + turned.right);  // 42 boot`,
      caption: 'Two blanks need two names, with a comma between them. For shoe, A is String and B is Integer. For turned, it is the other way round.',
    },
    {
      kind: 'code',
      heading: 'The mistake is caught early: this does not build',
      language: 'java',
      code: `Box<String> note = new Box<>("Feed the cat");
int days = note.open();   // error: incompatible types: String cannot be converted to int`,
      caption: 'This does not build, and that is good news. You see the mistake now, and not when somebody uses your program.',
    },
    {
      kind: 'code',
      heading: 'The same method, written twice',
      language: 'java',
      code: `static String lastText(List<String> items) {
    return items.get(items.size() - 1);
}
static Integer lastNumber(List<Integer> items) {
    return items.get(items.size() - 1);
}
System.out.println(lastText(List.of("Ada", "Ben")));   // Ben
System.out.println(lastNumber(List.of(7, 3, 9)));      // 9`,
      caption: 'The last position is always the size minus 1. Only the types differ between these two methods. So a method can use a blank too.',
    },
    {
      kind: 'code',
      heading: 'A method with a blank',
      language: 'java',
      code: `static <T> T last(List<T> items) {
    return items.get(items.size() - 1);
}
String name = last(List.of("Ada", "Ben"));   // here T is String
int score = last(List.of(7, 3, 9));          // here T is Integer
System.out.println(name + " " + score);      // Ben 9`,
      caption: 'The <T> before the return type says: this method has a blank called T. Java works out the type from what you hand over.',
    },
    {
      kind: 'steps',
      heading: 'Reading `static <T> T last(List<T> items)`',
      steps: [
        { title: '`<T>`', detail: 'Announces the blank. Without it, Java looks for a class with the name T and finds none.' },
        { title: '`T`', detail: 'The return type: one item of that type comes back.' },
        { title: '`List<T> items`', detail: 'What goes in: a list of that same type. A list of dogs goes in, so a dog comes out.' },
      ],
    },
    {
      kind: 'code',
      heading: 'T can be anything: this does not build',
      language: 'java',
      code: `static <T> int total(List<T> items) {
    int sum = 0;
    for (T item : items) {
        sum += item.price();   // error: cannot find symbol
    }
    return sum;
}`,
      caption: 'Somebody could hand over a list of texts, and a text has no price. So Java refuses to call price() on a plain T.',
    },
    {
      kind: 'code',
      heading: 'A blank with a limit',
      language: 'java',
      code: `interface Priced {
    int price();
}
record Plant(String name, int price) implements Priced {}
static <T extends Priced> int total(List<T> items) {
    int sum = 0;
    for (T item : items) sum += item.price();
    return sum;
}
System.out.println(total(List.of(new Plant("fern", 8), new Plant("cactus", 5)))); // 13`,
      caption: 'The words "extends Priced" let in only types that have a price() method. Now Java is sure that the call works.',
    },
    {
      kind: 'text',
      heading: 'extends, also for an interface',
      body: 'The limit is called a [[bound]]. Between `<` and `>` you always write `extends`, even when the limit is an interface. You never write `implements` there.\n\n`<T extends Priced>` reads as "any type T that is a Priced". Both `Plant` and `Priced` itself fit.\n\nYou can also put a bound on a class: `class Shelf<T extends Priced>`.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'A list of dogs is not a list of animals',
      body: 'Say Dog is a class that implements Animal. A Dog **is** an Animal. Still, a `List<Dog>` does not fit in a `List<Animal>` variable.\n\nWhy? Through that variable, somebody could add a Cat. The owner of the dog list would then find a cat in it.\n\nMake a new list instead: `List<Animal> all = new ArrayList<>(dogs);`. The copy may hold cats, and the dog list stays clean.',
    },
    {
      kind: 'steps',
      heading: 'Four messages, and what they mean',
      steps: [
        { title: '`incompatible types: Object cannot be converted to String`', detail: 'An Object comes out where you want a String. Look for a place in your class that still says `Object` and not `T`.' },
        { title: '`type Box does not take parameters`', detail: 'You wrote `Box<String>`, but the class has no blank. Put `<T>` behind its name: `class Box<T>`.' },
        { title: '`cannot find symbol ... class T`', detail: 'Nobody announced the blank. Write `<T>` behind the class name, or before the return type of the method.' },
        { title: '`unexpected type ... required: reference, found: int`', detail: 'You filled the blank with an `int`. Only object types fit, so write `Integer`.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'The usual names',
      body: 'A blank may have any name, but most people use one capital letter:\n\n- `T` for a type;\n- `E` for an element of a list or set;\n- `K` and `V` for the key and the value of a map.\n\nSo `Map<K, V>` in the Java documentation means "a map from some key type to some value type".',
    },
    {
      kind: 'summary',
      points: [
        'A generic class has a blank for a type. Box<T> becomes Box<String> when you use it.',
        'The compiler then checks what goes in and knows what comes out. No casts are needed.',
        'A generic method announces its blank before the return type: static <T> T last(List<T> items).',
        '<T extends Priced> allows only types that are a Priced, so you may call its methods.',
        'A List<Dog> is not a List<Animal>.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `Box note = new Box("hi");` without a type.', why: 'It builds, but Java treats what comes out as an Object. The checks are gone.', fix: 'Always fill in the blank: `Box<String> note = new Box<>("hi");`.' },
    { mistake: 'Leaving out `<T>` before the return type of a method.', why: 'Java thinks T is the name of a class and says "cannot find symbol".', fix: 'Announce the blank first: `static <T> T last(List<T> items)`.' },
    { mistake: 'Making a class generic when it only ever holds one type.', why: 'The blank makes the class harder to read and gives nothing back.', fix: 'Start with the real type. Add a T when a second type turns up.' },
  ],
  realWorld: [
    'Every List, Set and Map you use is a generic type from the Java library.',
    'Big web shops have classes such as `Page<T>`: one page of products, orders or reviews, all with the same code.',
    'Java only got generics in 2004. Older code is still full of casts, and you may meet it at work.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'coat-peg',
      title: 'Warm-Up: A Peg for Anything',
      brief: 'A coat peg holds one thing. Give the class a blank, and then make a peg for a text and one for a number.',
      difficulty: 1,
      xp: 50,
      hints: [
        'The first line becomes `public class Peg<T> {`.',
        'There are three places with `Object`: the field, the constructor and the return type of `take`.',
        'In Main, the first peg becomes `Peg<String> coat = new Peg<>("red coat");`.',
        'The second peg is for a whole number: `Peg<Integer> locker = new Peg<>(12);`. Print `"Locker: " + locker.take()`.',
      ],
      starter: [
        {
          name: 'Peg.java',
          source: `// 1. Give this class a blank: write <T> behind its name.
public class Peg {

    // 2. Write T in the three places that say Object.
    private Object item;

    public Peg(Object item) {
        this.item = item;
    }

    public Object take() {
        return item;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // 3. Fill in the blank: this is a peg for a String.
        Peg coat = new Peg("red coat");
        System.out.println("Coat: " + coat.take());

        // 4. Make a second peg, called locker. It holds the number 12.
        //    Then print what it holds:
        //    Locker: 12
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Peg.java',
          source: `// 1. Give this class a blank: write <T> behind its name.
public class Peg<T> {

    // 2. Write T in the three places that say Object.
    private T item;

    public Peg(T item) {
        this.item = item;
    }

    public T take() {
        return item;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // 3. Fill in the blank: this is a peg for a String.
        Peg<String> coat = new Peg<>("red coat");
        System.out.println("Coat: " + coat.take());

        // 4. Make a second peg, called locker. It holds the number 12.
        //    Then print what it holds:
        //    Locker: 12
        Peg<Integer> locker = new Peg<>(12);
        System.out.println("Locker: " + locker.take());
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'The class Peg has one blank', assert: found('Peg.class.getTypeParameters().length == 1', 'class Peg<T>', 'a class Peg without one blank') },
        { id: 't2', description: 'The word Object is gone from Peg.java', assert: found('!Check.source("Peg.java").contains("Object")', 'T in all three places', 'the word Object in Peg.java') },
        { id: 't3', description: 'coat is a peg for a String', assert: codeHas('Main.java', ['Peg<String>coat=newPeg<'], 'Peg<String> coat = new Peg<>("red coat");', 'no such line') },
        { id: 't4', description: 'locker is a peg for a whole number', assert: codeHas('Main.java', ['Peg<Integer>locker=newPeg<'], 'Peg<Integer> locker = new Peg<>(12);', 'no such line') },
        { id: 't5', description: 'The program prints Locker: 12', assert: printsLine('Locker:', 'Locker: 12') },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'recently-played',
      title: 'Recently Played',
      brief: 'A music player remembers the last few songs. A map app wants the same for places. Turn the class into one that works for any type.',
      difficulty: 3,
      xp: 120,
      hints: [
        'Start with the first line: `public class Recent<T> {`. Then replace every `Object` in the class by `T`.',
        'In `add`, put the item at the end. If the list is now longer than `max`, remove position 0.',
        'The method `firstOr` needs its own blank: `public static <T> T firstOr(List<T> items, T other)`.',
      ],
      starter: [
        {
          name: 'Recent.java',
          source: `import java.util.*;

// 1. Make this a generic class: Recent<T>.
//    Then use T instead of Object everywhere in it.
public class Recent {
    private final List<Object> items = new ArrayList<>();
    private final int max;

    public Recent(int max) {
        this.max = max;
    }

    // 2. Put the item at the end. Keep only the newest items:
    //    never more than max. The oldest one goes first.
    public void add(Object item) {
        items.add(item);
    }

    // 3. Give back the item that was added last.
    //    (You may count on it that there is one.)
    public Object newest() {
        return items.get(0);
    }

    public List<Object> all() {
        return items;
    }
}
`,
        },
        {
          name: 'Tools.java',
          source: `import java.util.*;

public class Tools {
    // 4. Make this a generic method. It gives back the first item
    //    of the list, or the second choice when the list is empty.
    public static Object firstOr(List<Object> items, Object other) {
        return other;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // When your class is ready, write Recent<String> and new Recent<>(2) here.
        Recent songs = new Recent(2);
        songs.add("Yesterday");
        songs.add("Hey Jude");
        songs.add("Let It Be");
        System.out.println("All: " + songs.all());
        System.out.println("Newest: " + songs.newest());
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Recent.java',
          source: `import java.util.*;

// 1. Make this a generic class: Recent<T>.
//    Then use T instead of Object everywhere in it.
public class Recent<T> {
    private final List<T> items = new ArrayList<>();
    private final int max;

    public Recent(int max) {
        this.max = max;
    }

    // 2. Put the item at the end. Keep only the newest items:
    //    never more than max. The oldest one goes first.
    public void add(T item) {
        items.add(item);
        if (items.size() > max) {
            items.remove(0);
        }
    }

    // 3. Give back the item that was added last.
    //    (You may count on it that there is one.)
    public T newest() {
        return items.get(items.size() - 1);
    }

    public List<T> all() {
        return items;
    }
}
`,
        },
        {
          name: 'Tools.java',
          source: `import java.util.*;

public class Tools {
    // 4. Make this a generic method. It gives back the first item
    //    of the list, or the second choice when the list is empty.
    public static <T> T firstOr(List<T> items, T other) {
        if (items.isEmpty()) {
            return other;
        }
        return items.get(0);
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // When your class is ready, write Recent<String> and new Recent<>(2) here.
        Recent<String> songs = new Recent<>(2);
        songs.add("Yesterday");
        songs.add("Hey Jude");
        songs.add("Let It Be");
        System.out.println("All: " + songs.all());
        System.out.println("Newest: " + songs.newest());
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'A Recent<String> gives back a String, without a cast', assert: '{ Recent<String> r = new Recent<>(3); r.add("Paris"); r.add("Rome"); String s = r.newest(); return Check.same("Rome", s); }' },
        { id: 't2', description: 'The same class works for numbers', assert: '{ Recent<Integer> r = new Recent<>(5); r.add(4); r.add(9); int n = r.newest() + 1; return Check.same(10, n); }' },
        { id: 't3', description: 'It keeps only the newest items, in the order they came', assert: '{ Recent<String> r = new Recent<>(3); for (String s : List.of("a", "b", "c", "d", "e")) r.add(s); List<String> all = r.all(); return Check.same(List.of("c", "d", "e"), all); }' },
        { id: 't4', description: 'firstOr gives back the first item, with the type of the list', assert: '{ String s = Tools.firstOr(List.of("tea", "milk"), "water"); int n = Tools.firstOr(List.of(8, 2), 0); return Check.same("tea 8", s + " " + n); }' },
        { id: 't5', description: 'firstOr gives back the second choice when the list is empty', assert: '{ List<String> none = new ArrayList<>(); String s = Tools.firstOr(none, "water"); return Check.same("water", s); }' },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'java',
      id: 'garden-centre',
      title: 'Bug Hunt: The Garden Centre',
      brief: 'A shelf in a garden centre can find its cheapest item and add up its prices. Both answers are wrong. And the cheapest item comes back with the wrong type.',
      difficulty: 3,
      xp: 110,
      hints: [
        'A `Shelf<Plant>` should give back a Plant, not just a Priced. Which word in the first line of `cheapest` decides that?',
        'Say the test in `cheapest` out loud. When does it pick a new item?',
        'At which position does the loop in `total` start?',
      ],
      support: [
        { name: 'Priced.java', source: 'public interface Priced {\n    int price();\n}\n' },
        { name: 'Plant.java', source: 'public record Plant(String name, int price) implements Priced {}\n' },
        { name: 'Tool.java', source: 'public record Tool(String name, int price, boolean sharp) implements Priced {}\n' },
      ],
      starter: [
        {
          name: 'Shelf.java',
          source: `import java.util.*;

public class Shelf<T extends Priced> {
    private final List<T> items = new ArrayList<>();

    public void add(T item) {
        items.add(item);
    }

    // Gives back the item with the lowest price, with its own type.
    public Priced cheapest() {
        T best = items.get(0);
        for (T item : items) {
            if (item.price() > best.price()) {
                best = item;
            }
        }
        return best;
    }

    // Adds up the prices of all items.
    public int total() {
        int sum = 0;
        for (int i = 1; i < items.size(); i++) {
            sum += items.get(i).price();
        }
        return sum;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Shelf<Plant> plants = new Shelf<>();
        plants.add(new Plant("fern", 8));
        plants.add(new Plant("cactus", 5));
        plants.add(new Plant("palm", 30));
        System.out.println("Cheapest: " + plants.cheapest());
        System.out.println("Total: " + plants.total());
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Shelf.java',
          source: `import java.util.*;

public class Shelf<T extends Priced> {
    private final List<T> items = new ArrayList<>();

    public void add(T item) {
        items.add(item);
    }

    // Gives back the item with the lowest price, with its own type.
    public T cheapest() {
        T best = items.get(0);
        for (T item : items) {
            if (item.price() < best.price()) {
                best = item;
            }
        }
        return best;
    }

    // Adds up the prices of all items.
    public int total() {
        int sum = 0;
        for (T item : items) {
            sum += item.price();
        }
        return sum;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Shelf<Plant> plants = new Shelf<>();
        plants.add(new Plant("fern", 8));
        plants.add(new Plant("cactus", 5));
        plants.add(new Plant("palm", 30));
        System.out.println("Cheapest: " + plants.cheapest());
        System.out.println("Total: " + plants.total());
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'cheapest finds the lowest price', assert: '{ Shelf<Plant> s = new Shelf<>(); s.add(new Plant("rose", 12)); s.add(new Plant("ivy", 4)); s.add(new Plant("oak", 60)); return Check.same(4, s.cheapest().price()); }' },
        { id: 't2', description: 'The cheapest item of a Shelf<Plant> is a Plant', assert: '{ Shelf<Plant> s = new Shelf<>(); s.add(new Plant("rose", 12)); s.add(new Plant("ivy", 4)); Plant p = s.cheapest(); return Check.same("ivy", p.name()); }' },
        { id: 't3', description: 'The cheapest item of a Shelf<Tool> is a Tool', assert: '{ Shelf<Tool> s = new Shelf<>(); s.add(new Tool("spade", 20, false)); s.add(new Tool("saw", 15, true)); Tool t = s.cheapest(); return Check.same(true, t.sharp()); }' },
        { id: 't4', description: 'total counts every item, the first one too', assert: '{ Shelf<Plant> s = new Shelf<>(); s.add(new Plant("rose", 12)); s.add(new Plant("ivy", 4)); s.add(new Plant("oak", 60)); return Check.same(76, s.total()); }' },
        { id: 't5', description: 'The total of an empty shelf is 0', assert: 'Check.same(0, new Shelf<Plant>().total())' },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'There were three mistakes:\n\n- `cheapest` gave back a `Priced`. The caller then only knows the price, not the name. With `T` as the return type, a `Shelf<Plant>` gives back a Plant.\n- The test used `>`, so it found the most expensive item.\n- The loop in `total` started at position 1 and skipped the first item. A for-each loop cannot make that mistake.',
    },
    {
      kind: 'match',
      id: 'does-it-build',
      title: 'What Does the Compiler Say?',
      brief: 'Here is `class Box<T>` with a constructor `Box(T item)` and a method `T open()`. Drop each line on the right answer. `note` is a `Box<String>`.',
      difficulty: 3,
      xp: 70,
      hints: ['Read T as String for `note`.', 'Only object types may fill the blank.'],
      targets: [
        { id: 'ok', label: 'It builds' },
        { id: 'no', label: 'It does not build' },
      ],
      cards: [
        { id: 'c1', label: '`Box<Integer> b = new Box<>(7);`', targetId: 'ok', wrongFeedback: 'Java turns the int 7 into an Integer by itself.' },
        { id: 'c2', label: '`Box<int> b = new Box<>(7);`', targetId: 'no', wrongFeedback: 'An int is not an object, so it cannot fill the blank.' },
        { id: 'c3', label: '`String s = note.open();`', targetId: 'ok', wrongFeedback: 'T is String here, so a String comes out.' },
        { id: 'c4', label: '`Integer n = note.open();`', targetId: 'no', wrongFeedback: 'A String comes out of this box, not an Integer.' },
        { id: 'c5', label: '`Box<String> b = new Box<>(7);`', targetId: 'no', wrongFeedback: 'The blank says String, and 7 is a number.' },
        { id: 'c6', label: '`Object o = note.open();`', targetId: 'ok', wrongFeedback: 'Every object fits in a variable of type Object, and so does a String.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Filling In the Blank',
      brief: 'Read generic code, and say what the compiler accepts.',
      difficulty: 3,
      xp: 90,
      hints: ['Replace T by the real type while you read.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `static <T> T middle(List<T> items) {
    return items.get(items.size() / 2);
}
System.out.println(middle(List.of("x", "y", "z")) + middle(List.of(1, 2, 3, 4)));`,
          accept: ['y3'], explanation: '3 / 2 is 1 for whole numbers, so the first call gives y. 4 / 2 is 2, so the second gives the 3 at position 2.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `class Pair<A, B> {
    A left;
    B right;
    Pair(A left, B right) { this.left = left; this.right = right; }
    Pair<B, A> swap() { return new Pair<>(right, left); }
}
Pair<String, Integer> p = new Pair<>("row", 5);
System.out.println(p.swap().left + 1);`,
          options: [
            { id: 'a', text: 'row1', feedback: 'After swap, the left side holds what was on the right.' },
            { id: 'b', text: '6' },
            { id: 'c', text: '51', feedback: 'That would need text. The left side is now an Integer, so + adds.' },
          ],
          correct: ['b'], explanation: '`swap` gives a `Pair<Integer, String>`. Its left is 5, and 5 + 1 is 6.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept', prompt: 'What is the main gain of `Box<T>` over a box that holds an Object?',
          options: [
            { id: 'a', text: 'The program uses less memory', feedback: 'It holds the same item either way.' },
            { id: 'b', text: 'One box can hold text and numbers at the same time', feedback: 'That is what the Object box does, and it is the problem.' },
            { id: 'c', text: 'Wrong types are found before the program runs' },
          ],
          correct: ['c'], explanation: 'The compiler knows what is in the box. You need no casts, so none can go wrong.',
        },
        {
          id: 'q4', type: 'fill', style: 'fill-gap', prompt: 'T must be a type that is a Priced, so that `price()` can be called. Which word is missing?', codeLanguage: 'java',
          code: 'static <T ____ Priced> int priceOf(T item) {\n    return item.price();\n}',
          accept: ['extends'], explanation: 'Between < and > the word is always extends, also when Priced is an interface.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'Dog implements Animal. You have a `List<Dog>` called dogs. Which line builds?',
          options: [
            { id: 'a', text: '`List<Animal> all = new ArrayList<>(dogs);`' },
            { id: 'b', text: '`List<Animal> all = dogs;`', feedback: 'Then somebody could add a cat to the dogs through `all`. Java refuses it.' },
            { id: 'c', text: '`List<Dog> more = new ArrayList<Animal>(dogs);`', feedback: 'A list of animals may hold a cat, so it is no list of dogs.' },
          ],
          correct: ['a'], explanation: 'This makes a new list of animals and copies the dogs into it. The old list stays as it is.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading', prompt: 'The compiler says "cannot find symbol: class T". What is missing?', codeLanguage: 'java',
          code: 'static T first(List<T> items) {\n    return items.get(0);\n}',
          options: [
            { id: 'a', text: 'An import line for T', feedback: 'T is not a class. It is only a name for the blank.' },
            { id: 'b', text: 'The `<T>` before the return type' },
            { id: 'c', text: 'A cast in front of `items.get(0)`', feedback: 'A list of T already gives back a T.' },
          ],
          correct: ['b'], explanation: 'Announce the blank first: `static <T> T first(List<T> items)`.',
        },
      ],
    },
  ],
  masteryRequires: ['recently-played', 'quiz'],
};

/* ================================================================== */
/* java.equality                                                        */
/* ================================================================== */

const equality: Lesson = {
  estimatedMinutes: 70,
  objectives: [
    { id: 'o1', text: 'Say what `==` and `equals` compare, and choose the right one.' },
    { id: 'o2', text: 'Write `equals` and `hashCode` for your own class.' },
    { id: 'o3', text: 'Explain why a HashSet can lose an item when `hashCode` is missing.' },
    { id: 'o4', text: 'Sort your own objects with `Comparable`.' },
    { id: 'o5', text: 'Sort them in a second way with a `Comparator`.' },
  ],
  newTerms: [
    { term: 'Object', plain: 'The most general type in Java. Every object fits in a variable of this type.' },
    { term: 'instanceof', plain: 'Asks whether an object is of a certain type. It can give the object a new name of that type in the same step.' },
    { term: 'hash code', plain: 'A whole number that Java works out from an object, to find it back quickly.' },
    { term: 'bucket', plain: 'One of the drawers inside a HashSet or HashMap. The hash code says which drawer an item goes in.' },
    { term: 'natural order', plain: 'The usual order of a type: numbers from low to high, text by the alphabet.' },
    { term: 'Comparator', plain: 'An object whose only job is to say which of two others comes first.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Two copies of the same book',
      intro: 'You and a friend both own a copy of the same book. Do you have the same book? That depends on what you mean.',
      pairs: [
        { icon: '📖', everyday: 'Is it this very copy, with your name in it?', idea: '`==`: is it one and the same object?' },
        { icon: '📚', everyday: 'Is it the same title by the same writer?', idea: '`equals`: do two objects mean the same?' },
        { icon: '🔢', everyday: 'The number of the shelf where a library keeps it', idea: 'The [[hash code]]: it says where to look' },
        { icon: '🔤', everyday: 'The rule that puts books in line: by writer, then by title', idea: '`compareTo`: which of two comes first?' },
      ],
      limits: 'A reader sees at once that two copies have the same title. Java does not. You have to tell it what counts.',
    },
    {
      kind: 'text',
      heading: 'Two different questions',
      body: 'For an `int`, a `double` or a `boolean`, `==` compares the values. That is what you want.\n\nFor objects, `==` asks something else: do both variables point to **one and the same object**? Two objects with the same data are still two objects.\n\nThe method `equals` is there for the other question: do these two **mean** the same? Each class gives its own answer.',
    },
    {
      kind: 'trace',
      heading: 'A class and a record',
      intro: 'Both hold the number of a house. Watch how differently they answer.',
      language: 'java',
      code: `class House {
    int number;
    House(int number) { this.number = number; }
}
record Flat(int number) {}
House a = new House(7);
House b = new House(7);
House c = a;
System.out.println(a == b);
System.out.println(a == c);
System.out.println(a.equals(b));
System.out.println(new Flat(7).equals(new Flat(7)));`,
      steps: [
        { line: 6, say: 'Make a house with number 7.', vars: { a: 'House #1 (number 7)' } },
        { line: 7, say: 'Make another one. The data is the same, but it is a second object.', vars: { a: 'House #1 (number 7)', b: 'House #2 (number 7)' } },
        { line: 8, say: 'No `new` here. c points to the first house.', vars: { a: 'House #1 (number 7)', b: 'House #2 (number 7)', c: 'House #1 (number 7)' } },
        { line: 9, say: 'Are a and b one object? No, there are two.', vars: { a: 'House #1 (number 7)', b: 'House #2 (number 7)', c: 'House #1 (number 7)' }, out: 'false' },
        { line: 10, say: 'a and c point to the same object.', vars: { a: 'House #1 (number 7)', b: 'House #2 (number 7)', c: 'House #1 (number 7)' }, out: 'true' },
        { line: 11, say: 'House has no `equals` of its own. The built-in one does the same as `==`.', vars: { a: 'House #1 (number 7)', b: 'House #2 (number 7)', c: 'House #1 (number 7)' }, out: 'false' },
        { line: 12, say: 'Every record comes with an `equals` that compares the data.', vars: { a: 'House #1 (number 7)', b: 'House #2 (number 7)', c: 'House #1 (number 7)' }, out: 'true' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never compare text with ==',
      body: 'A String is an object too. `name == "Ada"` may be true in a small test, because Java shares equal texts that are written in the code.\n\nText that comes from the keyboard or a file is a new object. Then the same line gives false.\n\nAlways write `name.equals("Ada")`. The same goes for `Integer` objects.',
    },
    {
      kind: 'text',
      heading: 'Records do it for you',
      body: 'Every record gets `equals`, `hashCode` and `toString` for free. They use all of its values.\n\nSo for plain data, a record is the easiest answer. You can put records in a HashSet or use them as keys, and everything works.\n\nIn an ordinary class you write these methods yourself. You do so when two objects with the same data should count as one.',
    },
    {
      kind: 'code',
      heading: 'Your own equals, in small steps',
      language: 'java',
      code: `class Stamp {
    private final String country;
    private final int year;

    Stamp(String country, int year) {
        this.country = country;
        this.year = year;
    }

    @Override
    public boolean equals(Object other) {
        if (!(other instanceof Stamp)) {   // is it something else?
            return false;
        }
        Stamp s = (Stamp) other;           // now we know that it is a stamp
        return country.equals(s.country) && year == s.year;
    }
}

Stamp mine = new Stamp("Peru", 1960);
System.out.println(mine.equals(new Stamp("Peru", 1960)));   // true
System.out.println(mine.equals("Peru"));                    // false`,
      caption: '[[instanceof]] asks whether other is a Stamp. The cast then gives it the type Stamp, so that you can use its fields.',
    },
    {
      kind: 'code',
      heading: 'equals and hashCode in a class',
      language: 'java',
      code: `class Stamp {
    private final String country;
    private final int year;

    Stamp(String country, int year) {
        this.country = country;
        this.year = year;
    }

    @Override
    public boolean equals(Object other) {
        if (!(other instanceof Stamp s)) return false;
        return country.equals(s.country) && year == s.year;
    }

    @Override
    public int hashCode() {
        return Objects.hash(country, year);
    }
}`,
      caption: 'Here instanceof Stamp s does the question and the cast in one go. New is hashCode: it gives back a number that belongs to the data. You will soon see what that is for.',
    },
    {
      kind: 'steps',
      heading: 'Reading equals, piece by piece',
      steps: [
        { title: '`equals(Object other)`', detail: 'The type must be [[Object]], because Java may compare your stamp with anything.' },
        { title: '`other instanceof Stamp s`', detail: '[[instanceof]] asks: is it a Stamp? If so, `s` is a new name for it, with the type Stamp. For null the answer is no.' },
        { title: '`if (!(...)) return false;`', detail: 'Something that is not a stamp is never equal to one.' },
        { title: 'The last line', detail: 'Compare the fields that count. Leave out the ones that do not, such as a note about where you bought it.' },
        { title: '`Objects.hash(country, year)`', detail: 'Works out one whole number from the values between the brackets. The same values always give the same number. `Objects` is a class in java.util.' },
        { title: '`@Override`', detail: 'Lets the compiler check that you spelled the method right. With a `Stamp` instead of an `Object` in the brackets, it would complain.' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'How a HashSet finds an item',
      intro: 'A HashSet does not look at every item. It goes straight to one drawer, called a [[bucket]].',
      stages: [
        { name: 'You ask', detail: 'Is there a stamp from Peru, 1960?', view: 'album.contains(peru1960)' },
        { name: 'Work out the number', detail: 'The set calls hashCode on the stamp you ask about.', view: 'hashCode() gives a number, say 42' },
        { name: 'Go to one bucket', detail: 'The number decides which drawer to open. All the others stay closed. That is why it is fast.', view: 'bucket 0  [ ]\nbucket 1  [ ]\nbucket 2  [ Peru 1960, Cuba 1971 ]  <--' },
        { name: 'Compare what is inside', detail: 'Two different stamps can share a drawer. So the set uses equals to be sure.', view: 'Peru 1960  equals?  yes' },
        { name: 'Answer', detail: 'Found. A stamp with another number would have led to another drawer.', view: 'true' },
      ],
    },
    {
      kind: 'trace',
      heading: 'The stamp that got lost',
      intro: 'This class has `equals`, but somebody forgot `hashCode`.',
      language: 'java',
      code: `class Stamp {
    private final String country;
    Stamp(String country) { this.country = country; }
    @Override public boolean equals(Object other) {
        return other instanceof Stamp s && country.equals(s.country);
    }
}
Set<Stamp> album = new HashSet<>();
album.add(new Stamp("Peru"));
Stamp wanted = new Stamp("Peru");
System.out.println(new Stamp("Peru").equals(wanted));
System.out.println(album.contains(wanted));
album.add(wanted);
System.out.println(album.size());`,
      steps: [
        { line: 8, say: 'Start with an empty album.', vars: { album: '{}' } },
        { line: 9, say: 'The set asks this stamp for its hash code. Without your own `hashCode`, the number has nothing to do with the data.', vars: { album: '{Peru}' } },
        { line: 10, say: 'Another object with the same data.', vars: { album: '{Peru}', wanted: 'Peru' } },
        { line: 11, say: '`equals` works fine: the countries are the same.', vars: { album: '{Peru}', wanted: 'Peru' }, out: 'true' },
        { line: 12, say: 'But the wanted stamp has another hash code. The set does not find a match, and says no.', vars: { album: '{Peru}', wanted: 'Peru' }, out: 'false' },
        { line: 13, say: 'So the set thinks it is new, and lets it in.', vars: { album: '{Peru, Peru}', wanted: 'Peru' } },
        { line: 14, say: 'A set with a duplicate. With `hashCode` in place, this would print 1.', vars: { album: '{Peru, Peru}', wanted: 'Peru' }, out: '2' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'The rule to remember',
      body: 'Equal objects must have equal hash codes. So write both methods or neither, and use the same fields in both.\n\nThe other way round is not needed. Two different stamps may have the same number by accident. `equals` then sorts it out.\n\nBest use fields that never change. If the number changes while an object is in a set, the set cannot find it any more.',
    },
    {
      kind: 'code',
      heading: 'Java can sort these already',
      language: 'java',
      code: `List<Integer> sizes = new ArrayList<>(List.of(40, 25, 33));
Collections.sort(sizes);
System.out.println(sizes);   // [25, 33, 40]

List<String> names = new ArrayList<>(List.of("Omar", "Bo", "Tess"));
Collections.sort(names);
System.out.println(names);   // [Bo, Omar, Tess]`,
      caption: 'Collections.sort changes the list itself. It does not give back a new one. Collections, with an s, is a class in java.util.',
    },
    {
      kind: 'text',
      heading: 'Which one comes first?',
      body: 'Java can sort numbers and text, because it knows their [[natural order]]. It cannot guess how to sort your own objects.\n\nYou tell it with the interface `Comparable`. It has one method, `compareTo`. It compares this object with another one and gives back an int:\n\n- below 0: this one comes first;\n- 0: they are level;\n- above 0: the other one comes first.\n\n`Integer.compare(a, b)` gives such a number for two ints. A String has its own `compareTo`.',
    },
    {
      kind: 'code',
      heading: 'The number that says who is first',
      language: 'java',
      code: `System.out.println(Integer.compare(3, 8));       // -1: 3 comes first
System.out.println(Integer.compare(8, 8));       // 0: level
System.out.println(Integer.compare(9, 8));       // 1: 8 comes first

System.out.println("Ada".compareTo("Cem"));      // -2: Ada comes first
System.out.println("Cem".compareTo("Ada"));      // 2: Ada comes first
System.out.println("Ada".compareTo("Ada"));      // 0: level`,
      caption: 'With text, the number can be larger than 1. So only ask whether it is below 0, 0 or above 0. Capital letters come before small ones.',
    },
    {
      kind: 'trace',
      heading: 'Sorting cyclists by time',
      intro: 'The fastest comes first. If two have the same time, the name decides.',
      language: 'java',
      code: `record Cyclist(String name, int minutes) implements Comparable<Cyclist> {
    public int compareTo(Cyclist other) {
        int byTime = Integer.compare(minutes, other.minutes);
        if (byTime != 0) return byTime;
        return name.compareTo(other.name);
    }
}
List<Cyclist> race = new ArrayList<>();
race.add(new Cyclist("Tess", 52));
race.add(new Cyclist("Omar", 47));
race.add(new Cyclist("Bo", 52));
Collections.sort(race);
for (Cyclist c : race) System.out.println(c.name() + " " + c.minutes());`,
      steps: [
        { line: 11, say: 'Three cyclists, in the order they were typed in.', vars: { race: '[Tess 52, Omar 47, Bo 52]' } },
        { line: 12, say: '`Collections.sort` calls `compareTo` again and again, on two cyclists at a time.', vars: { race: '[Tess 52, Omar 47, Bo 52]' } },
        { line: 3, say: 'Take Omar and Tess. 47 is less than 52, so the answer is below 0: Omar goes first.', vars: { minutes: '47', 'other.minutes': '52', byTime: '-1' } },
        { line: 5, say: 'Take Bo and Tess. Their times are level, so the names decide. Bo comes before Tess.', vars: { name: '"Bo"', 'other.name': '"Tess"', byTime: '0' } },
        { line: 13, say: 'The list itself has changed. Omar is on top.', vars: { race: '[Omar 47, Bo 52, Tess 52]', c: 'Omar 47' }, out: 'Omar 47' },
        { line: 13, say: 'Then Bo.', vars: { race: '[Omar 47, Bo 52, Tess 52]', c: 'Bo 52' }, out: 'Bo 52' },
        { line: 13, say: 'And Tess.', vars: { race: '[Omar 47, Bo 52, Tess 52]', c: 'Tess 52' }, out: 'Tess 52' },
      ],
    },
    {
      kind: 'code',
      heading: 'A second way to sort: a Comparator',
      language: 'java',
      code: `record Cyclist(String name, int minutes) {}

class ByName implements Comparator<Cyclist> {
    public int compare(Cyclist a, Cyclist b) {
        return a.name().compareTo(b.name());
    }
}

List<Cyclist> race = new ArrayList<>();
race.add(new Cyclist("Tess", 52));
race.add(new Cyclist("Bo", 47));
race.sort(new ByName());             // Bo, Tess
race.sort(new ByName().reversed());  // Tess, Bo`,
      caption: 'A class has one natural order at most. A Comparator is a separate object, so you can have as many as you like. A later lesson shows a shorter way to write them.',
    },
    {
      kind: 'code',
      heading: 'The highest first',
      language: 'java',
      code: `record Player(String name, int points) {}

class MostPoints implements Comparator<Player> {
    public int compare(Player a, Player b) {
        int byPoints = Integer.compare(b.points(), a.points());   // b stands first
        if (byPoints != 0) return byPoints;
        return a.name().compareTo(b.name());                      // level: use the names
    }
}

List<Player> team = new ArrayList<>(List.of(new Player("Tess", 3), new Player("Omar", 8), new Player("Bo", 3)));
team.sort(new MostPoints());
for (Player p : team) System.out.println(p.name() + " " + p.points());   // Omar 8, Bo 3, Tess 3`,
      caption: 'With a first, the lowest number comes first. Change places, and the highest comes first. The names still go from A to Z, because there a stands first.',
    },
    {
      kind: 'summary',
      points: [
        '== asks whether two variables point to one object. equals asks whether two objects mean the same.',
        'Records compare their data for you. In a class you write equals and hashCode yourself.',
        'Write both, with the same fields. Otherwise a HashSet or HashMap loses things.',
        'Comparable gives a class its natural order. compareTo answers below 0, 0 or above 0.',
        'A Comparator is a separate object that sorts in another way.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Comparing text with `==`.', why: 'It asks whether it is one object. Text from a person or a file is always a new one.', fix: 'Write `a.equals(b)`, or `a.equalsIgnoreCase(b)` when capitals do not matter.' },
    { mistake: 'Writing `equals(Stamp other)` instead of `equals(Object other)`.', why: 'That is a different method. A list or a set never calls it.', fix: 'Put `@Override` above it. The compiler then tells you when it does not match.' },
    { mistake: 'Writing `return minutes - other.minutes;` in compareTo.', why: 'With very large and very negative numbers the difference does not fit in an int, and the order is wrong.', fix: 'Use `Integer.compare(minutes, other.minutes)`.' },
  ],
  realWorld: [
    'A school app compares pupils by their pupil number, not by name. Two children can have the same name.',
    'Shops sort the same products by price, by name or by stars. Each button uses another Comparator.',
    'Editors such as IntelliJ IDEA write equals and hashCode for you, but you still choose the fields.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'two-mugs',
      title: 'Warm-Up: Two Blue Mugs',
      brief: 'You and a friend have the same kind of mug. Ask Java whether they are one object, and whether they are equal.',
      difficulty: 1,
      xp: 50,
      hints: [
        'For job 1, write `typed.equals("blue")` between the round brackets.',
        'For job 2, keep the brackets around the question: `System.out.println("One mug: " + (mine == yours));`.',
        'For job 3: `"Equal mugs: " + mine.equals(yours)`.',
        'For job 4, call `shelf.add(...)` twice. For job 5: `Collections.sort(sizes);`.',
      ],
      support: [{ name: 'Mug.java', source: 'public record Mug(String colour, int size) {}\n' }],
      starter: [{
        name: 'Main.java',
        source: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        // new String(...) makes a new text object, just like text from the keyboard.
        String typed = new String("blue");

        // 1. This prints false. Repair it: compare the text with equals.
        System.out.println("Typed blue: " + (typed == "blue"));

        Mug mine = new Mug("blue", 30);
        Mug yours = new Mug("blue", 30);

        // 2. Are they one and the same object? Ask with ==, and print:
        //    One mug: false

        // 3. Do they mean the same? Ask with equals, and print:
        //    Equal mugs: true

        Set<Mug> shelf = new HashSet<>();
        // 4. Add both mugs to the set. How many will it keep?

        System.out.println("On the shelf: " + shelf.size());

        List<Integer> sizes = new ArrayList<>(List.of(30, 45, 25));
        // 5. Sort the list with Collections.sort.

        System.out.println("Sizes: " + sizes);
    }
}
`,
      }],
      solution: [{
        name: 'Main.java',
        source: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        // new String(...) makes a new text object, just like text from the keyboard.
        String typed = new String("blue");

        // 1. This prints false. Repair it: compare the text with equals.
        System.out.println("Typed blue: " + (typed.equals("blue")));

        Mug mine = new Mug("blue", 30);
        Mug yours = new Mug("blue", 30);

        // 2. Are they one and the same object? Ask with ==, and print:
        //    One mug: false
        System.out.println("One mug: " + (mine == yours));

        // 3. Do they mean the same? Ask with equals, and print:
        //    Equal mugs: true
        System.out.println("Equal mugs: " + mine.equals(yours));

        Set<Mug> shelf = new HashSet<>();
        // 4. Add both mugs to the set. How many will it keep?
        shelf.add(mine);
        shelf.add(yours);
        System.out.println("On the shelf: " + shelf.size());

        List<Integer> sizes = new ArrayList<>(List.of(30, 45, 25));
        // 5. Sort the list with Collections.sort.
        Collections.sort(sizes);
        System.out.println("Sizes: " + sizes);
    }
}
`,
      }],
      tests: [
        { id: 't1', description: 'The typed text is compared with equals, and the answer is true', assert: `${printsLine('Typed blue:', 'Typed blue: true')} && ${codeHas('Main.java', ['typed.equals("blue")', '"blue".equals(typed)'], 'typed.equals("blue") in your code', 'no equals for the typed text')}` },
        { id: 't2', description: 'The program prints One mug: false, and == gives the answer', assert: `${printsLine('One mug:', 'One mug: false')} && ${codeHas('Main.java', ['mine==yours', 'yours==mine'], 'mine == yours in your code', 'no == for the two mugs')}` },
        { id: 't3', description: 'The program prints Equal mugs: true, and equals gives the answer', assert: `${printsLine('Equal mugs:', 'Equal mugs: true')} && ${codeHas('Main.java', ['mine.equals(yours)', 'yours.equals(mine)'], 'mine.equals(yours) in your code', 'no equals for the two mugs')}` },
        { id: 't4', description: 'Both mugs are added, and the set keeps one', assert: `${codeHas('Main.java', ['shelf.add(mine)'], 'shelf.add(mine) in your code', 'no such line')} && ${codeHas('Main.java', ['shelf.add(yours)'], 'shelf.add(yours) in your code', 'no such line')} && ${printsLine('On the shelf:', 'On the shelf: 1')}` },
        { id: 't5', description: 'The sizes go from small to large', assert: printsLine('Sizes:', 'Sizes: [25, 30, 45]') },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'cinema-seats',
      title: 'Cinema Seats',
      brief: 'The app of a cinema sells seat C 4 twice, because it does not see that two seats are the same. Teach the class Seat to compare itself.',
      difficulty: 3,
      xp: 120,
      hints: [
        'In `equals`, start with `if (!(other instanceof Seat s)) return false;`. Then compare both fields.',
        'For `hashCode`, use `Objects.hash(row, number)`.',
        'In `compareTo`, compare the rows first: `int byRow = row.compareTo(other.row);`. Only when that is 0, compare the numbers.',
      ],
      starter: [
        {
          name: 'Seat.java',
          source: `import java.util.*;

public class Seat implements Comparable<Seat> {
    private final String row;
    private final int number;

    public Seat(String row, int number) {
        this.row = row;
        this.number = number;
    }

    // 1. Two seats are equal when the row and the number are the same.
    @Override
    public boolean equals(Object other) {
        return this == other;
    }

    // 2. Equal seats must give the same number.
    @Override
    public int hashCode() {
        return System.identityHashCode(this); // a number for this one object
    }

    // 3. Row A comes before row B. In the same row, the lowest number is first.
    @Override
    public int compareTo(Seat other) {
        return 0;
    }

    @Override
    public String toString() {
        return row + number;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Set<Seat> sold = new HashSet<>();
        sold.add(new Seat("C", 4));
        System.out.println("Is C4 sold? " + sold.contains(new Seat("C", 4)));

        List<Seat> seats = new ArrayList<>();
        seats.add(new Seat("B", 10));
        seats.add(new Seat("C", 4));
        seats.add(new Seat("B", 9));
        Collections.sort(seats);
        System.out.println("In order: " + seats);
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Seat.java',
          source: `import java.util.*;

public class Seat implements Comparable<Seat> {
    private final String row;
    private final int number;

    public Seat(String row, int number) {
        this.row = row;
        this.number = number;
    }

    // 1. Two seats are equal when the row and the number are the same.
    @Override
    public boolean equals(Object other) {
        if (!(other instanceof Seat s)) return false;
        return row.equals(s.row) && number == s.number;
    }

    // 2. Equal seats must give the same number.
    @Override
    public int hashCode() {
        return Objects.hash(row, number);
    }

    // 3. Row A comes before row B. In the same row, the lowest number is first.
    @Override
    public int compareTo(Seat other) {
        int byRow = row.compareTo(other.row);
        if (byRow != 0) return byRow;
        return Integer.compare(number, other.number);
    }

    @Override
    public String toString() {
        return row + number;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Set<Seat> sold = new HashSet<>();
        sold.add(new Seat("C", 4));
        System.out.println("Is C4 sold? " + sold.contains(new Seat("C", 4)));

        List<Seat> seats = new ArrayList<>();
        seats.add(new Seat("B", 10));
        seats.add(new Seat("C", 4));
        seats.add(new Seat("B", 9));
        Collections.sort(seats);
        System.out.println("In order: " + seats);
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'Seats with the same row and number are equal, also when the row text is another object', assert: found('new Seat("D", 7).equals(new Seat(new String("D"), 7)) && new Seat("AA", 300).equals(new Seat(new String("AA"), 300))', 'two seats D7 that are equal', 'two seats D7 that are not equal') },
        { id: 't2', description: 'Another row or another number makes a different seat', assert: `${found('!new Seat("D", 7).equals(new Seat("D", 8))', 'D7 and D8 are different', 'D7 and D8 are equal')} && ${found('!new Seat("D", 7).equals(new Seat("E", 7))', 'D7 and E7 are different', 'D7 and E7 are equal')}` },
        { id: 't3', description: 'A seat is not equal to a piece of text or to null, and the program does not stop', assert: `{ Object text = "D7"; return ${found('!new Seat("D", 7).equals(text)', 'a seat is not equal to text', 'a seat is equal to text')} && ${found('!new Seat("D", 7).equals(null)', 'a seat is not equal to null', 'a seat is equal to null')}; }` },
        { id: 't4', description: 'A HashSet keeps equal seats only once and finds them back', assert: `{ Set<Seat> s = new HashSet<>(); s.add(new Seat("F", 12)); s.add(new Seat("F", 12)); s.add(new Seat("F", 13)); return Check.same(2, s.size()) && ${found('s.contains(new Seat("F", 13))', 'seat F13 is found in the set', 'seat F13 is not found in the set')}; }` },
        { id: 't5', description: 'Seats are sorted by row, then by number (9 before 10)', assert: '{ List<Seat> l = new ArrayList<>(List.of(new Seat("C", 1), new Seat("A", 10), new Seat("B", 3), new Seat("A", 9), new Seat("B", 2))); Collections.sort(l); return Check.same("[A9, A10, B2, B3, C1]", l.toString()); }' },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'java',
      id: 'baking-contest',
      title: 'Bug Hunt: The Baking Contest',
      brief: 'The jury gave points to every cake. The highest score should be on top, and a level score is sorted by name. The board is wrong, and the search finds nobody.',
      difficulty: 3,
      xp: 110,
      hints: [
        'The highest score must come first. Which of the two scores should `Integer.compare` get first?',
        'What does `compare` give back when two scores are level? It should look at the names then.',
        'The name in the search comes from the keyboard. How do you compare text?',
      ],
      input: 'Lotte\n',
      support: [
        { name: 'Cake.java', source: 'public record Cake(String baker, int points) {}\n' },
      ],
      starter: [
        {
          name: 'BestFirst.java',
          source: `import java.util.*;

// Puts the cake with the most points first.
// With the same points, the bakers are in the order of the alphabet.
public class BestFirst implements Comparator<Cake> {
    @Override
    public int compare(Cake a, Cake b) {
        return Integer.compare(a.points(), b.points());
    }
}
`,
        },
        {
          name: 'Board.java',
          source: `import java.util.*;

public class Board {
    private final List<Cake> cakes = new ArrayList<>();

    public void add(Cake cake) {
        cakes.add(cake);
    }

    // Gives back a sorted copy of the list.
    public List<Cake> ranking() {
        List<Cake> sorted = new ArrayList<>(cakes);
        sorted.sort(new BestFirst());
        return sorted;
    }

    // Gives back the points of this baker, or -1 if there is no such baker.
    public int pointsOf(String baker) {
        for (Cake c : cakes) {
            if (c.baker() == baker) return c.points();
        }
        return -1;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Board board = new Board();
        board.add(new Cake("Yara", 7));
        board.add(new Cake("Lotte", 9));
        board.add(new Cake("Finn", 7));
        for (Cake c : board.ranking()) {
            System.out.println(c.points() + " " + c.baker());
        }
        Scanner in = new Scanner(System.in);
        System.out.println("Whose points do you want to see?");
        System.out.println("Points: " + board.pointsOf(in.nextLine()));
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'BestFirst.java',
          source: `import java.util.*;

// Puts the cake with the most points first.
// With the same points, the bakers are in the order of the alphabet.
public class BestFirst implements Comparator<Cake> {
    @Override
    public int compare(Cake a, Cake b) {
        int byPoints = Integer.compare(b.points(), a.points());
        if (byPoints != 0) return byPoints;
        return a.baker().compareTo(b.baker());
    }
}
`,
        },
        {
          name: 'Board.java',
          source: `import java.util.*;

public class Board {
    private final List<Cake> cakes = new ArrayList<>();

    public void add(Cake cake) {
        cakes.add(cake);
    }

    // Gives back a sorted copy of the list.
    public List<Cake> ranking() {
        List<Cake> sorted = new ArrayList<>(cakes);
        sorted.sort(new BestFirst());
        return sorted;
    }

    // Gives back the points of this baker, or -1 if there is no such baker.
    public int pointsOf(String baker) {
        for (Cake c : cakes) {
            if (c.baker().equals(baker)) return c.points();
        }
        return -1;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Board board = new Board();
        board.add(new Cake("Yara", 7));
        board.add(new Cake("Lotte", 9));
        board.add(new Cake("Finn", 7));
        for (Cake c : board.ranking()) {
            System.out.println(c.points() + " " + c.baker());
        }
        Scanner in = new Scanner(System.in);
        System.out.println("Whose points do you want to see?");
        System.out.println("Points: " + board.pointsOf(in.nextLine()));
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'The most points come first', assert: '{ Board b = new Board(); b.add(new Cake("Ann", 3)); b.add(new Cake("Bob", 8)); b.add(new Cake("Cas", 5)); return Check.same(List.of(new Cake("Bob", 8), new Cake("Cas", 5), new Cake("Ann", 3)), b.ranking()); }' },
        { id: 't2', description: 'With the same points, the names are in the order of the alphabet', assert: '{ Board b = new Board(); b.add(new Cake("Zoe", 6)); b.add(new Cake("Ann", 6)); b.add(new Cake("Max", 6)); b.add(new Cake("Bob", 9)); return Check.same(List.of(new Cake("Bob", 9), new Cake("Ann", 6), new Cake("Max", 6), new Cake("Zoe", 6)), b.ranking()); }' },
        { id: 't3', description: 'pointsOf finds a baker whose name was typed in', assert: '{ Board b = new Board(); b.add(new Cake("Ann", 3)); b.add(new Cake("Bob", 8)); return Check.same(8, b.pointsOf(new String("Bob"))); }' },
        { id: 't4', description: 'pointsOf gives -1 for somebody who did not bake', assert: '{ Board b = new Board(); b.add(new Cake("Ann", 3)); return Check.same(-1, b.pointsOf("Tim")); }' },
        { id: 't5', description: 'The whole program finds the points of Finn', assert: 'Check.run("Main", "Finn").contains("Points: 7")' },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'There were three mistakes:\n\n- `Integer.compare(a, b)` puts the lowest first. Swapping the two gives the highest first.\n- For level scores the answer was 0, so the names were never used.\n- `c.baker() == baker` asks whether it is one object. A name from the keyboard is a new object, so nobody was found. `equals` compares the letters.',
    },
    {
      kind: 'order',
      id: 'find-in-set',
      title: 'Looking Something Up in a HashSet',
      brief: 'You call `contains` on a HashSet that has the item you want. Put the steps in order.',
      difficulty: 2,
      xp: 60,
      hints: ['The number comes first. It says where to look.', '`equals` is only used on what is in the same drawer.'],
      items: [
        { id: 'ask', label: 'You call contains with an object' },
        { id: 'hash', label: 'The set asks that object for its hash code' },
        { id: 'bucket', label: 'The number leads to one bucket' },
        { id: 'equals', label: 'The set compares with equals inside that bucket' },
        { id: 'answer', label: 'The answer is true' },
      ],
      orderingRules: [
        { before: 'ask', after: 'hash', reason: 'The set only starts to work when you ask something.' },
        { before: 'hash', after: 'bucket', reason: 'Without the number, the set does not know which bucket to open.' },
        { before: 'bucket', after: 'equals', reason: 'The set only compares with the items in the bucket it has opened.' },
        { before: 'equals', after: 'answer', reason: 'Two different objects can share a bucket, so the set must be sure first.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Same, Equal or First?',
      brief: 'Decide what Java compares, and predict the order.',
      difficulty: 3,
      xp: 90,
      hints: ['Count how many times `new` runs.', 'An answer below 0 means: this one comes first.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `record Coin(int cents) {}
Coin a = new Coin(50);
Coin b = new Coin(50);
System.out.println((a == b) + " " + a.equals(b));`,
          options: [
            { id: 'a', text: 'true true', feedback: 'There are two objects here, because `new` ran twice.' },
            { id: 'b', text: 'false true' },
            { id: 'c', text: 'false false', feedback: 'That is what a plain class would do. Records compare their data.' },
          ],
          correct: ['b'], explanation: 'Two objects, so `==` is false. The `equals` of a record compares the values.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `record Coin(int cents) {}
Set<Coin> purse = new HashSet<>();
purse.add(new Coin(10));
purse.add(new Coin(20));
purse.add(new Coin(10));
System.out.println(purse.size());`,
          accept: ['2'], explanation: 'Every record has `equals` and `hashCode`. The set sees that the third coin equals the first.',
        },
        {
          id: 'q3', type: 'choice', style: 'scenario', prompt: 'A class has `equals` but no `hashCode`. You add an object to a HashSet, and ask for an equal one. What is most likely?',
          options: [
            { id: 'a', text: 'The set says that it is not there' },
            { id: 'b', text: 'The set finds it, because it only uses equals', feedback: 'It uses the hash code first, to choose a bucket.' },
            { id: 'c', text: 'The code does not build', feedback: 'It builds. That is why this mistake is easy to miss.' },
          ],
          correct: ['a'], explanation: 'The two objects have different hash codes, so the set never sees them as a match.',
        },
        {
          id: 'q4', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `class ByLength implements Comparator<String> {
    public int compare(String a, String b) {
        return Integer.compare(a.length(), b.length());
    }
}
List<String> words = new ArrayList<>(List.of("pear", "fig", "banana"));
words.sort(new ByLength());
System.out.println(words.get(0) + " " + words.get(2));`,
          accept: ['fig banana'], explanation: 'The shortest word comes first: fig has 3 letters, pear 4 and banana 6.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: '`a.compareTo(b)` gives back -1. What does it say?',
          options: [
            { id: 'a', text: 'Something went wrong', feedback: 'A number below 0 is a normal answer here.' },
            { id: 'b', text: 'b comes before a', feedback: 'That would be a number above 0.' },
            { id: 'c', text: 'a comes before b' },
          ],
          correct: ['c'], explanation: 'Below 0 means that the object you called it on comes first.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading', prompt: 'The user types `yes`, but this never prints Great. Why?', codeLanguage: 'java',
          code: `Scanner in = new Scanner(System.in);
String answer = in.nextLine();
if (answer == "yes") System.out.println("Great");`,
          options: [
            { id: 'a', text: 'nextLine gives back a number', feedback: 'It gives back a String.' },
            { id: 'b', text: '`==` asks for one and the same object. It must be `answer.equals("yes")`' },
            { id: 'c', text: 'The braces after the if are missing', feedback: 'Braces are a good habit, but one statement works without them.' },
          ],
          correct: ['b'], explanation: 'The typed text is a new object. `equals` compares the letters.',
        },
      ],
    },
  ],
  masteryRequires: ['cinema-seats', 'quiz'],
};

/* ================================================================== */
/* java.null-optional                                                   */
/* ================================================================== */

const nullOptional: Lesson = {
  estimatedMinutes: 60,
  objectives: [
    { id: 'o1', text: 'Explain what null is, and name three places it comes from.' },
    { id: 'o2', text: 'Read the message of a NullPointerException and find the empty variable.' },
    { id: 'o3', text: 'Refuse a missing value at the door, with a clear message.' },
    { id: 'o4', text: 'Give back an Optional when there may be no answer.' },
    { id: 'o5', text: 'Take the value out of an Optional safely.' },
  ],
  newTerms: [
    { term: 'null', plain: 'The value of a variable that points to no object at all.' },
    { term: 'exception', plain: 'What Java calls a problem that stops a running program. It has a name and often a message.', concept: 'error-handling' },
    { term: 'NullPointerException', plain: 'The exception you get when you ask something of null, such as its length. Many people say NPE.' },
    { term: 'Optional', plain: 'A small box that holds one object or is empty. It warns the reader that there may be no answer.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The key board in a hotel',
      intro: 'Behind the desk of a small hotel there is a board with one place for each room. A key may hang there, or not.',
      pairs: [
        { icon: '🪝', everyday: 'An empty place', idea: '[[null]]: the variable is there, but it points to nothing' },
        { icon: '🔑', everyday: 'Reaching for the key without looking, and grabbing air', idea: 'A [[NullPointerException]]: you ask something of null' },
        { icon: '🛎️', everyday: 'Asking for the name of a guest before you hand out a room', idea: 'Checking a value at the door' },
        { icon: '✉️', everyday: 'An envelope that says "there may be a key in here, please look"', idea: 'An [[Optional]]: nobody can overlook that it may be empty' },
      ],
      limits: 'You see an empty place from far away. In code, null looks like any other variable until you use it.',
    },
    {
      kind: 'text',
      heading: 'What null is',
      body: 'A variable for an object points to that object. It can also point to nothing. That is [[null]].\n\nYou know null from JavaScript. Java has no `undefined`: there is only null.\n\nTypes with a small letter, such as `int` and `boolean`, always have a value. They can never be null. Types with a capital letter can: `String`, `Integer`, lists and your own classes.',
    },
    {
      kind: 'code',
      heading: 'Where null comes from',
      language: 'java',
      code: `class Guest {
    String name;       // a field without a value is null
    int nights;        // an int field starts at 0
}
Guest guest = new Guest();
System.out.println(guest.name);        // null
System.out.println(guest.nights);      // 0

Map<Integer, String> rooms = new HashMap<>();
System.out.println(rooms.get(12));     // null: no such key

String coat = null;                    // somebody wrote it down
System.out.println(coat);              // null`,
      caption: 'Printing null is fine. The trouble starts when you ask it to do something.',
    },
    {
      kind: 'trace',
      heading: 'Grabbing air',
      intro: 'The hotel has a guest in room 11, and nobody in room 12.',
      language: 'java',
      code: `Map<Integer, String> rooms = new HashMap<>();
rooms.put(11, "Nora");
String guest = rooms.get(11);
System.out.println(guest.toUpperCase());
String other = rooms.get(12);
System.out.println("Looking up room 12");
System.out.println(other.toUpperCase());
System.out.println("Done");`,
      steps: [
        { line: 1, say: 'An empty map from room number to name.', vars: { rooms: '{}' } },
        { line: 2, say: 'Nora takes room 11.', vars: { rooms: '{11=Nora}' } },
        { line: 3, say: 'The map finds her.', vars: { rooms: '{11=Nora}', guest: '"Nora"' } },
        { line: 4, say: 'There is a String, so it can answer.', vars: { rooms: '{11=Nora}', guest: '"Nora"' }, out: 'NORA' },
        { line: 5, say: 'Room 12 is not in the map. `get` gives null, and nothing seems wrong yet.', vars: { rooms: '{11=Nora}', guest: '"Nora"', other: 'null' } },
        { line: 6, say: 'The program just goes on.', vars: { rooms: '{11=Nora}', guest: '"Nora"', other: 'null' }, out: 'Looking up room 12' },
        { line: 7, say: 'Now we ask null for capital letters. The program stops here. "Done" is never printed.', vars: { rooms: '{11=Nora}', guest: '"Nora"', other: 'null' }, out: 'Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.toUpperCase()" because "other" is null' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Reading the message',
      steps: [
        { title: 'NullPointerException', detail: 'The kind of problem: something was null.' },
        { title: 'Cannot invoke "String.toUpperCase()"', detail: 'What Java tried to do. Invoke means: call a method.' },
        { title: 'because "other" is null', detail: 'Which variable was empty. This is the part you need.' },
        { title: 'Then look back', detail: 'Line 7 is where it went wrong. The null came in earlier, on line 5. Ask where the variable got its value.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'It says "<local1>" on my computer',
      body: 'When you build with a plain `javac`, the names of your variables are not kept. The message then says something like `"<local1>" is null`.\n\nBuild with `javac -g Main.java` to keep the names. The labs in this app and most editors do that for you.',
    },
    {
      kind: 'code',
      heading: 'Look before you use it',
      language: 'java',
      code: `Map<Integer, String> rooms = new HashMap<>();
String guest = rooms.get(12);

if (guest != null) {
    System.out.println("Good morning, " + guest);
} else {
    System.out.println("Room 12 is free");
}

System.out.println("Nora".equals(guest)); // false, and safe`,
      caption: 'For null you use == and !=. In the last line the fixed text comes first. It is never null, so asking it is always safe.',
    },
    {
      kind: 'code',
      heading: 'A number that may be missing',
      language: 'java',
      code: `Map<String, Integer> ages = new HashMap<>();
ages.put("Rex", 4);

Integer age = ages.get("Tiger");   // an Integer may be null
if (age == null) {
    System.out.println("We do not know the age");
} else {
    System.out.println("Age: " + age);
}`,
      caption: 'Keep the answer in an Integer, and look at it first. With int age = ages.get("Tiger"); the program would stop, because null cannot become an int.',
    },
    {
      kind: 'code',
      heading: 'Stop null at the door',
      language: 'java',
      code: `class Booking {
    private final String guest;

    Booking(String guest) {
        this.guest = Objects.requireNonNull(guest, "a booking needs a guest");
    }

    int nameLength() {
        return guest.length();   // never null here
    }
}`,
      caption: 'requireNonNull gives the value back when it is there. When it is null, the program stops at once with your message. Objects is a class in java.util.',
    },
    {
      kind: 'code',
      heading: 'What you see after new Booking(null)',
      language: 'text',
      code: `Exception in thread "main" java.lang.NullPointerException: a booking needs a guest`,
      caption: 'It is the same kind of exception as before, but now with your own words. Whoever reads it knows what to repair.',
    },
    {
      kind: 'text',
      heading: 'Why stop early?',
      body: 'Without the check, the null goes into the object quietly. The program may stop a minute later, in another file. Then you have to search for where it came from.\n\nWith the check, it stops on the line that made the mistake.\n\nDo this in constructors, for values that must be there. The rest of the class can then trust its fields.',
    },
    {
      kind: 'text',
      heading: 'When there may be no answer',
      body: 'Sometimes "nothing" is a normal answer. Room 12 may simply be free.\n\nA method that gives back a `String` does not say that. The caller finds out when the program stops.\n\nAn `Optional<String>` does say it. It is a box with one String in it, or with nothing. Whoever calls the method has to open the box, and so has to think about the empty case.',
    },
    {
      kind: 'code',
      heading: 'Three ways to make one',
      language: 'java',
      code: `Optional<String> full = Optional.of("Nora");        // there is a value
Optional<String> empty = Optional.empty();          // there is none

String maybe = null;
Optional<String> either = Optional.ofNullable(maybe); // null becomes empty

System.out.println(full);    // Optional[Nora]
System.out.println(empty);   // Optional.empty
System.out.println(either);  // Optional.empty`,
      caption: 'Optional.of(null) stops the program with a NullPointerException. If the value may be null, use ofNullable.',
    },
    {
      kind: 'trace',
      heading: 'A method that says "maybe"',
      intro: 'The method wraps the answer. The caller decides what to do when there is none.',
      language: 'java',
      code: `static Optional<String> guestIn(int room, Map<Integer, String> rooms) {
    return Optional.ofNullable(rooms.get(room));
}
Map<Integer, String> rooms = Map.of(11, "Nora");
Optional<String> first = guestIn(11, rooms);
Optional<String> second = guestIn(12, rooms);
System.out.println(first.isPresent());
System.out.println(first.orElse("free"));
System.out.println(second.orElse("free"));`,
      steps: [
        { line: 4, say: 'One guest, in room 11.', vars: { rooms: '{11=Nora}' } },
        { line: 2, say: 'The map knows room 11. `ofNullable` puts the name in a box.', vars: { room: '11', rooms: '{11=Nora}' } },
        { line: 5, say: 'We get a box with Nora in it.', vars: { rooms: '{11=Nora}', first: 'Optional[Nora]' } },
        { line: 2, say: 'Room 12 is not in the map. `ofNullable` turns the null into an empty box.', vars: { room: '12', rooms: '{11=Nora}' } },
        { line: 6, say: 'We get an empty box, not a null.', vars: { rooms: '{11=Nora}', first: 'Optional[Nora]', second: 'Optional.empty' } },
        { line: 7, say: '`isPresent` asks whether there is something in it.', vars: { rooms: '{11=Nora}', first: 'Optional[Nora]', second: 'Optional.empty' }, out: 'true' },
        { line: 8, say: '`orElse` gives the value when there is one.', vars: { rooms: '{11=Nora}', first: 'Optional[Nora]', second: 'Optional.empty' }, out: 'Nora' },
        { line: 9, say: 'The second box is empty, so we get our own second choice.', vars: { rooms: '{11=Nora}', first: 'Optional[Nora]', second: 'Optional.empty' }, out: 'free' },
      ],
    },
    {
      kind: 'code',
      heading: 'Look into the box first',
      language: 'java',
      code: `Optional<String> box = Optional.of("Nora");

if (box.isPresent()) {
    String name = box.get();              // safe: we know that it is full
    System.out.println(name.length());    // 4
}

Optional<Integer> none = Optional.empty();
System.out.println(none.isEmpty());       // true: the opposite of isPresent
System.out.println(none.orElse(0) + 1);   // 1`,
      caption: 'get() takes the value out of the box. orElse(0) does the same, but it has a second choice ready.',
    },
    {
      kind: 'code',
      heading: 'Search a list, and maybe find nothing',
      language: 'java',
      code: `static Optional<String> firstLong(List<String> names) {
    for (String name : names) {
        if (name.length() > 4) {
            return Optional.of(name);   // found one: stop looking
        }
    }
    return Optional.empty();            // the loop has ended: there is none
}

System.out.println(firstLong(List.of("Bo", "Samira", "Viktor")));   // Optional[Samira]
System.out.println(firstLong(List.of("Bo", "Al")));                 // Optional.empty`,
      caption: 'The last return stands below the loop. Inside the loop, the method would give up after the first name.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'get() is the old problem in a new coat',
      body: '`box.get()` takes the value out without looking. If the box is empty, the program stops with `NoSuchElementException: No value present`.\n\nUse `orElse(...)` when you have a second choice. Or ask `isPresent()` first, and call `get()` only inside that `if`.',
    },
    {
      kind: 'steps',
      heading: 'Where Optional does not belong',
      steps: [
        { title: 'Not for a list', detail: 'Give back an empty list instead. A loop over an empty list does nothing, which is what you want.' },
        { title: 'Not for a field or for what goes into a method', detail: 'Optional is meant for what a method gives back. That is where the warning helps.' },
        { title: 'Not for something that is always there', detail: 'A box around everything hides the few places where a value may be missing.' },
        { title: 'Never null itself', detail: 'A method with the return type Optional must not give back null. Use `Optional.empty()`.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'null means: this variable points to no object. An int or a boolean is never null.',
        'A NullPointerException tells you which variable was null. Look back to where it got its value.',
        'Check values at the door with Objects.requireNonNull and a clear message.',
        'Give back an Optional when "no answer" is normal. Make it with of, empty or ofNullable.',
        'Take the value out with orElse, or ask isPresent before you call get.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `Optional.of(map.get(key))`.', why: 'When the key is missing, get gives null, and `Optional.of(null)` stops the program.', fix: 'Write `Optional.ofNullable(map.get(key))`.' },
    { mistake: 'Writing `int age = ages.get(name);` for a name that may be missing.', why: 'The map gives null, and null cannot become an int. You get a NullPointerException.', fix: 'Use `getOrDefault`, or keep it in an `Integer` and compare it with null.' },
    { mistake: 'Putting `if (x != null)` around every line.', why: 'It hides the real question: may this value be missing at all?', fix: 'Check once, where the value comes in. After that, trust it.' },
  ],
  realWorld: [
    'The man who invented null in 1965, Tony Hoare, later called it his billion-dollar mistake.',
    'NullPointerException is one of the most common problems in the logs of Java systems.',
    'Many Java libraries give back an Optional when they look up one item by its number.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'cloakroom',
      title: 'Warm-Up: The Cloakroom',
      brief: 'A theatre keeps coats under a number. Some numbers have no coat. Deal with the empty places, first with an if and then with an Optional.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Job 1 needs `if (second == null) { ... } else { ... }`. Move the finished line into the else part.',
        'For job 2: `Optional<String> box = Optional.ofNullable(coats.get(1));`.',
        'For job 3: `System.out.println("Is there a coat? " + box.isPresent());`.',
        'For job 4: `"Number 1: " + box.orElse("empty")`. Job 5 is the same with a new box for `coats.get(3)`.',
      ],
      starter: [{
        name: 'Main.java',
        source: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<Integer, String> coats = new HashMap<>();
        coats.put(1, "red coat");

        // 1. There is no coat under number 2, so this prints null.
        //    Use an if: when second is null, print "Number 2: empty".
        String second = coats.get(2);
        System.out.println("Number 2: " + second);

        // 2. Make an Optional<String> called box from coats.get(1).
        //    Use Optional.ofNullable.

        // 3. Ask the box whether it is full, with isPresent:
        //    Is there a coat? true

        // 4. Print what is in the box. Use orElse with "empty":
        //    Number 1: red coat

        // 5. Do the same for coats.get(3), with a second box:
        //    Number 3: empty
    }
}
`,
      }],
      solution: [{
        name: 'Main.java',
        source: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<Integer, String> coats = new HashMap<>();
        coats.put(1, "red coat");

        // 1. There is no coat under number 2, so this prints null.
        //    Use an if: when second is null, print "Number 2: empty".
        String second = coats.get(2);
        if (second == null) {
            System.out.println("Number 2: empty");
        } else {
            System.out.println("Number 2: " + second);
        }

        // 2. Make an Optional<String> called box from coats.get(1).
        //    Use Optional.ofNullable.
        Optional<String> box = Optional.ofNullable(coats.get(1));

        // 3. Ask the box whether it is full, with isPresent:
        //    Is there a coat? true
        System.out.println("Is there a coat? " + box.isPresent());

        // 4. Print what is in the box. Use orElse with "empty":
        //    Number 1: red coat
        System.out.println("Number 1: " + box.orElse("empty"));

        // 5. Do the same for coats.get(3), with a second box:
        //    Number 3: empty
        Optional<String> third = Optional.ofNullable(coats.get(3));
        System.out.println("Number 3: " + third.orElse("empty"));
    }
}
`,
      }],
      tests: [
        { id: 't1', description: 'The program prints Number 2: empty, and an if looks for null', assert: `${printsLine('Number 2:', 'Number 2: empty')} && ${codeHas('Main.java', ['if(second==null)', 'if(second!=null)', 'if(null==second)', 'if(null!=second)'], 'an if that compares second with null', 'no such if')}` },
        { id: 't2', description: 'box is made with Optional.ofNullable', assert: codeHas('Main.java', ['Optional<String>box=Optional.ofNullable('], 'Optional<String> box = Optional.ofNullable(...);', 'no such line') },
        { id: 't3', description: 'The program prints Is there a coat? true, and isPresent gives the answer', assert: `${printsLine('Is there a coat?', 'Is there a coat? true')} && ${codeHas('Main.java', ['box.isPresent()'], 'box.isPresent() in your code', 'no box.isPresent()')}` },
        { id: 't4', description: 'The program prints Number 1: red coat', assert: printsLine('Number 1:', 'Number 1: red coat') },
        { id: 't5', description: 'The program prints Number 3: empty, and orElse gives the second choice', assert: `${printsLine('Number 3:', 'Number 3: empty')} && ${codeHas('Main.java', ['.orElse("empty")'], 'orElse("empty") in your code', 'no orElse("empty")')}` },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'hotel-desk',
      title: 'The Hotel Desk',
      brief: 'Finish the class for the desk of a small hotel. A room can be free, and the program must never stop because of that.',
      difficulty: 3,
      xp: 120,
      hints: [
        '`rooms.get(room)` gives the name or null. `Optional.ofNullable(...)` turns that into a box.',
        'In `nameTag`, call your own `guestIn(room)` and use `orElse`.',
        'In `firstFree`, go through the numbers. At the first one that is not in the map, `return Optional.of(number);`. After the loop, return the empty box.',
      ],
      starter: [
        {
          name: 'Hotel.java',
          source: `import java.util.*;

public class Hotel {
    private final Map<Integer, String> rooms = new HashMap<>();

    // 1. Refuse a guest who is null: use Objects.requireNonNull
    //    with the message "a guest needs a name".
    public void checkIn(int room, String guest) {
        rooms.put(room, guest);
    }

    // 2. Give back the guest in this room, or an empty Optional.
    public Optional<String> guestIn(int room) {
        return Optional.empty();
    }

    // 3. Give back the text for the door: the name of the guest,
    //    or "free" when there is nobody.
    public String nameTag(int room) {
        return "";
    }

    // 4. Give back the first number of the list that has no guest.
    //    If every room is taken, give back an empty Optional.
    public Optional<Integer> firstFree(List<Integer> numbers) {
        return Optional.empty();
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Hotel hotel = new Hotel();
        hotel.checkIn(11, "Nora");
        hotel.checkIn(12, "Sam");
        System.out.println("Room 11: " + hotel.nameTag(11));
        System.out.println("Room 14: " + hotel.nameTag(14));
        System.out.println("First free: " + hotel.firstFree(List.of(11, 12, 14, 15)));
        System.out.println("First free: " + hotel.firstFree(List.of(11, 12)));
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Hotel.java',
          source: `import java.util.*;

public class Hotel {
    private final Map<Integer, String> rooms = new HashMap<>();

    // 1. Refuse a guest who is null: use Objects.requireNonNull
    //    with the message "a guest needs a name".
    public void checkIn(int room, String guest) {
        rooms.put(room, Objects.requireNonNull(guest, "a guest needs a name"));
    }

    // 2. Give back the guest in this room, or an empty Optional.
    public Optional<String> guestIn(int room) {
        return Optional.ofNullable(rooms.get(room));
    }

    // 3. Give back the text for the door: the name of the guest,
    //    or "free" when there is nobody.
    public String nameTag(int room) {
        return guestIn(room).orElse("free");
    }

    // 4. Give back the first number of the list that has no guest.
    //    If every room is taken, give back an empty Optional.
    public Optional<Integer> firstFree(List<Integer> numbers) {
        for (Integer number : numbers) {
            if (!rooms.containsKey(number)) {
                return Optional.of(number);
            }
        }
        return Optional.empty();
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Hotel hotel = new Hotel();
        hotel.checkIn(11, "Nora");
        hotel.checkIn(12, "Sam");
        System.out.println("Room 11: " + hotel.nameTag(11));
        System.out.println("Room 14: " + hotel.nameTag(14));
        System.out.println("First free: " + hotel.firstFree(List.of(11, 12, 14, 15)));
        System.out.println("First free: " + hotel.firstFree(List.of(11, 12)));
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'guestIn gives a box with the name, or an empty box', assert: '{ Hotel h = new Hotel(); h.checkIn(7, "Ida"); return Check.same(Optional.of("Ida"), h.guestIn(7)) && Check.same(Optional.empty(), h.guestIn(8)); }' },
        { id: 't2', description: 'nameTag gives the name, or free', assert: '{ Hotel h = new Hotel(); h.checkIn(3, "Paul"); return Check.same("Paul free", h.nameTag(3) + " " + h.nameTag(4)); }' },
        { id: 't3', description: 'firstFree gives the first number without a guest', assert: '{ Hotel h = new Hotel(); h.checkIn(3, "Paul"); h.checkIn(5, "Ida"); return Check.same(Optional.of(9), h.firstFree(List.of(5, 3, 9, 4))); }' },
        { id: 't4', description: 'firstFree gives an empty box when every room is taken', assert: '{ Hotel h = new Hotel(); h.checkIn(3, "Paul"); h.checkIn(5, "Ida"); h.checkIn(6, "Ben"); return Check.same(Optional.of(4), h.firstFree(List.of(3, 4))) && Check.same(Optional.empty(), h.firstFree(List.of(3, 5))); }' },
        { id: 't5', description: 'checkIn refuses null with the message "a guest needs a name"', assert: '{ try { new Hotel().checkIn(1, null); } catch (NullPointerException e) { return Check.same("a guest needs a name", e.getMessage()); } return Check.same("the program stops with a NullPointerException", "nothing happened"); }' },
        { id: 't6', description: 'After null was refused, the room is still free', assert: '{ Hotel h = new Hotel(); h.checkIn(2, "Eva"); try { h.checkIn(1, null); } catch (NullPointerException e) { } return Check.same(Optional.of(1), h.firstFree(List.of(2, 1))); }' },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'java',
      id: 'pet-clinic',
      title: 'Bug Hunt: The Pet Clinic',
      brief: 'The program of an animal doctor stops when a pet is not in the files yet. Read the message, find the null, and repair the class.',
      difficulty: 3,
      xp: 110,
      hints: [
        'The first message names a method of Pets.java and a line. Which value is null there?',
        '`Optional.of` does not accept null. Which other method does?',
        'In `ownerLine`, what does `get()` do with an empty box?',
        'An `Integer` can be null, an `int` cannot. In `ageLine`, look at the value before you use it.',
      ],
      starter: [
        {
          name: 'Pets.java',
          source: `import java.util.*;

public class Pets {
    private final Map<String, String> owners = new HashMap<>();
    private final Map<String, Integer> ages = new HashMap<>();

    public void addOwner(String pet, String owner) {
        owners.put(pet, owner);
    }

    public void addAge(String pet, int age) {
        ages.put(pet, age);
    }

    // The owner of this pet, or an empty Optional if we do not know.
    public Optional<String> ownerOf(String pet) {
        return Optional.of(owners.get(pet));
    }

    // "Owner: Kim", or "Owner: unknown".
    public String ownerLine(String pet) {
        return "Owner: " + ownerOf(pet).get();
    }

    // "Age: 4", or "Age: unknown".
    public String ageLine(String pet) {
        int age = ages.get(pet);
        return "Age: " + age;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Pets pets = new Pets();
        pets.addOwner("Rex", "Kim");
        pets.addAge("Rex", 4);
        System.out.println(pets.ownerLine("Rex"));
        System.out.println(pets.ageLine("Rex"));
        System.out.println(pets.ownerLine("Tiger"));
        System.out.println(pets.ageLine("Tiger"));
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Pets.java',
          source: `import java.util.*;

public class Pets {
    private final Map<String, String> owners = new HashMap<>();
    private final Map<String, Integer> ages = new HashMap<>();

    public void addOwner(String pet, String owner) {
        owners.put(pet, owner);
    }

    public void addAge(String pet, int age) {
        ages.put(pet, age);
    }

    // The owner of this pet, or an empty Optional if we do not know.
    public Optional<String> ownerOf(String pet) {
        return Optional.ofNullable(owners.get(pet));
    }

    // "Owner: Kim", or "Owner: unknown".
    public String ownerLine(String pet) {
        return "Owner: " + ownerOf(pet).orElse("unknown");
    }

    // "Age: 4", or "Age: unknown".
    public String ageLine(String pet) {
        Integer age = ages.get(pet);
        if (age == null) {
            return "Age: unknown";
        }
        return "Age: " + age;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Pets pets = new Pets();
        pets.addOwner("Rex", "Kim");
        pets.addAge("Rex", 4);
        System.out.println(pets.ownerLine("Rex"));
        System.out.println(pets.ageLine("Rex"));
        System.out.println(pets.ownerLine("Tiger"));
        System.out.println(pets.ageLine("Tiger"));
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'ownerOf gives an empty box for an unknown pet', assert: 'Check.same(Optional.empty(), new Pets().ownerOf("Fluffy"))' },
        { id: 't2', description: 'ownerOf still finds an owner we know', assert: '{ Pets p = new Pets(); p.addOwner("Fluffy", "Jo"); return Check.same(Optional.of("Jo"), p.ownerOf("Fluffy")); }' },
        { id: 't3', description: 'ownerLine says the name, or Owner: unknown', assert: '{ Pets p = new Pets(); p.addOwner("Fluffy", "Jo"); return Check.same("Owner: Jo / Owner: unknown", p.ownerLine("Fluffy") + " / " + p.ownerLine("Spot")); }' },
        { id: 't4', description: 'ageLine says the age, or Age: unknown', assert: '{ Pets p = new Pets(); p.addAge("Spot", 12); return Check.same("Age: 12 / Age: unknown", p.ageLine("Spot") + " / " + p.ageLine("Fluffy")); }' },
        { id: 't5', description: 'A newborn pet has Age: 0, which is not unknown', assert: '{ Pets p = new Pets(); p.addAge("Pip", 0); return Check.same("Age: 0", p.ageLine("Pip")); }' },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'The maps give null for a pet they do not know. That null caused trouble in three places:\n\n- `Optional.of(null)` stops the program. `ofNullable` makes an empty box.\n- `get()` on an empty box stops it too. `orElse("unknown")` gives a second choice.\n- `int age = ages.get(pet)` tries to turn null into an int. An `Integer` can hold the null, so you can look first.\n\nA second choice of 0 for the age would be wrong: a newborn pet really is 0.',
    },
    {
      kind: 'match',
      id: 'full-empty-stop',
      title: 'Full, Empty or Stop?',
      brief: 'The map `rooms` holds only one pair: 11 leads to Nora. Drop each line on what happens.',
      difficulty: 3,
      xp: 70,
      hints: ['`rooms.get(12)` gives null.', 'Which way of making an Optional refuses null?'],
      targets: [
        { id: 'full', label: 'A box with a name' },
        { id: 'empty', label: 'An empty box' },
        { id: 'stop', label: 'The program stops' },
      ],
      cards: [
        { id: 'c1', label: '`Optional.ofNullable(rooms.get(12))`', targetId: 'empty', wrongFeedback: 'ofNullable accepts null and makes an empty box of it.' },
        { id: 'c2', label: '`Optional.of(rooms.get(12))`', targetId: 'stop', wrongFeedback: '`of` does not accept null.' },
        { id: 'c3', label: '`Optional.of(rooms.get(11))`', targetId: 'full', wrongFeedback: 'Room 11 is in the map, so there is a name to put in.' },
        { id: 'c4', label: '`Optional.empty().get()`', targetId: 'stop', wrongFeedback: 'You take something out of an empty box without looking.' },
        { id: 'c5', label: '`Optional.ofNullable(rooms.get(11))`', targetId: 'full', wrongFeedback: 'ofNullable keeps a value that is there.' },
        { id: 'c6', label: '`rooms.get(12).length()`', targetId: 'stop', wrongFeedback: 'You ask null for its length.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Is There Anything in There?',
      brief: 'Spot the null, read the message and open the box safely.',
      difficulty: 3,
      xp: 90,
      hints: ['Ask for each variable: may it point to nothing?'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading', prompt: 'Java says: Cannot invoke "String.length()" because "city" is null. What do you do first?',
          options: [
            { id: 'a', text: 'Look for the line that gave `city` its value' },
            { id: 'b', text: 'Look for a mistake in the method length', feedback: 'That method is part of Java, and it is fine. It was never called.' },
            { id: 'c', text: 'Change city to an int', feedback: 'A city name is text. The question is why there is no text.' },
          ],
          correct: ['a'], explanation: 'The message names the empty variable. The cause is earlier, where that variable should have got a value.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `Map<String, String> phone = new HashMap<>();
phone.put("Kim", "555");
Optional<String> a = Optional.ofNullable(phone.get("Kim"));
Optional<String> b = Optional.ofNullable(phone.get("Lee"));
System.out.println(a.orElse("none") + " " + b.orElse("none"));`,
          accept: ['555 none'], explanation: 'Kim is in the map, so the first box is full. Lee is not, so the second box is empty and you get the second choice.',
        },
        {
          id: 'q3', type: 'choice', style: 'concept', prompt: 'Which of these variables can be null?',
          options: [
            { id: 'a', text: '`int age`', feedback: 'An int always holds a number.' },
            { id: 'b', text: '`boolean open`', feedback: 'A boolean is true or false, never null.' },
            { id: 'c', text: '`Integer age`' },
          ],
          correct: ['c'], explanation: 'Integer is an object type, so the variable can point to nothing.',
        },
        {
          id: 'q4', type: 'choice', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `String answer = null;
if ("yes".equals(answer)) {
    System.out.println("Go");
} else {
    System.out.println("Wait");
}`,
          options: [
            { id: 'a', text: 'Go', feedback: 'The text yes is not equal to null.' },
            { id: 'b', text: 'Wait' },
            { id: 'c', text: 'Nothing: it stops with a NullPointerException', feedback: 'That would happen with `answer.equals("yes")`. Here the fixed text is asked.' },
          ],
          correct: ['b'], explanation: 'The call is made on `"yes"`, which is a real object. Comparing with null simply gives false.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'A method looks for all books of a writer. There may be none. What should it give back?',
          options: [
            { id: 'a', text: 'null', feedback: 'A loop over null stops the program.' },
            { id: 'b', text: 'An Optional with a list in it', feedback: 'That gives two ways to say "none": an empty box and an empty list.' },
            { id: 'c', text: 'An empty list' },
          ],
          correct: ['c'], explanation: 'An empty list already says "none", and a loop over it does nothing.',
        },
        {
          id: 'q6', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `Optional<Integer> found = Optional.empty();
int seats = 5;
if (found.isPresent()) {
    seats = seats + found.get();
}
System.out.println(seats + found.orElse(2));`,
          accept: ['7'], explanation: 'The box is empty, so the `if` is skipped. Then `orElse` gives 2, and 5 + 2 is 7.',
        },
      ],
    },
  ],
  masteryRequires: ['hotel-desk', 'quiz'],
};

/* ================================================================== */
/* java.exceptions-files                                                */
/* ================================================================== */

const exceptionsFiles: Lesson = {
  estimatedMinutes: 80,
  objectives: [
    { id: 'o1', text: 'Read a stack trace and find the line in your own code.' },
    { id: 'o2', text: 'Predict which lines run in try, catch and finally.' },
    { id: 'o3', text: 'Refuse bad input with an exception, also one of your own.' },
    { id: 'o4', text: 'Explain the difference between checked and unchecked exceptions.' },
    { id: 'o5', text: 'Read and write a small text file, also when some lines are broken.' },
  ],
  newTerms: [
    { term: 'exception', plain: 'An object that describes a problem. It stops the normal steps until something catches it.' },
    { term: 'stack trace', plain: 'The list of method calls that were busy when the problem happened, with file names and line numbers.', concept: 'stack-trace' },
    { term: 'checked exception', plain: 'An exception that Java forces you to think about. The code does not build until you catch it or announce it.' },
    { term: 'unchecked exception', plain: 'An exception that may come without any announcement, mostly because of a mistake in the code or the input.' },
    { term: 'Path', plain: 'An object that holds the place of a file, such as "scores.txt". The file does not have to exist.' },
    { term: 'try-with-resources', plain: 'A try with something in round brackets. Java closes that thing for you at the end, whatever happens.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The safety net in a circus',
      intro: 'An acrobat swings high above the ground. Most of the time nothing goes wrong. There is a net all the same.',
      pairs: [
        { icon: '🎪', everyday: 'The number that the acrobat performs', idea: 'The `try` block: the steps you hope will work' },
        { icon: '😱', everyday: 'A fall: the number stops right there', idea: 'An [[exception]] is thrown: the rest of the steps is skipped' },
        { icon: '🥅', everyday: 'The net that catches the acrobat', idea: 'The `catch` block: what to do when that problem happens' },
        { icon: '🧹', everyday: 'The floor is swept after every number, fall or no fall', idea: 'The `finally` block: it runs in both cases' },
      ],
      limits: 'A net catches everything that falls. A catch block only catches the kinds of problem that you name.',
    },
    {
      kind: 'text',
      heading: 'Exceptions in Java',
      body: 'You know `throw`, `try` and `catch` from JavaScript. Java uses the same words.\n\nThere is one big difference. In Java, every kind of problem has its own class. A few names: `NumberFormatException` for bad text, `ArithmeticException` for dividing by zero, `NullPointerException` for a null.\n\nSo a `catch` can say which kind it handles. Any other kind goes on to the method that made the call. If nobody catches it, the program stops.',
    },
    {
      kind: 'code',
      heading: 'What a stack trace looks like',
      language: 'text',
      code: `Exception in thread "main" java.lang.NumberFormatException: For input string: "two"
    at java.base/java.lang.Integer.parseInt(Integer.java:565)
    at Kiosk.cups(Kiosk.java:8)
    at Main.main(Main.java:5)`,
      caption: 'The place of the problem is on top, and main is at the bottom. Your own numbers will differ.',
    },
    {
      kind: 'steps',
      heading: 'Reading a stack trace',
      steps: [
        { title: 'Read the first line', detail: 'It names the kind of problem and the message. Here: "two" is not a number.' },
        { title: 'Skip the lines that start with java.base', detail: 'That is code from Java itself. It only noticed the problem.' },
        { title: 'Stop at the first file of your own', detail: 'Here it is line 8 of Kiosk.java. Start looking there.' },
        { title: 'Go down to see who called', detail: 'Line 5 of Main.java called the method `cups`. That is often where the bad value came from.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'try, catch and finally',
      intro: 'Two people order lemonade. The second answer is not a number.',
      language: 'java',
      code: `String[] answers = {"4", "two"};
for (String answer : answers) {
    try {
        int cups = Integer.parseInt(answer);
        System.out.println(cups + " cups");
    } catch (NumberFormatException e) {
        System.out.println("Not a number: " + answer);
    } finally {
        System.out.println("Next, please");
    }
}`,
      steps: [
        { line: 1, say: 'Two answers, both as text.', vars: { answers: '["4", "two"]' } },
        { line: 4, say: 'The text 4 becomes the number 4. No problem.', vars: { answers: '["4", "two"]', answer: '"4"', cups: '4' } },
        { line: 5, say: 'The try block goes on.', vars: { answers: '["4", "two"]', answer: '"4"', cups: '4' }, out: '4 cups' },
        { line: 9, say: 'Nothing went wrong, so catch is skipped. finally runs.', vars: { answers: '["4", "two"]', answer: '"4"' }, out: 'Next, please' },
        { line: 4, say: 'The second answer is not a number. `parseInt` throws, and line 5 is skipped.', vars: { answers: '["4", "two"]', answer: '"two"' } },
        { line: 6, say: 'The kind fits. The exception object is now called e.', vars: { answers: '["4", "two"]', answer: '"two"', e: 'NumberFormatException' } },
        { line: 7, say: 'The catch block runs.', vars: { answers: '["4", "two"]', answer: '"two"', e: 'NumberFormatException' }, out: 'Not a number: two' },
        { line: 9, say: 'finally runs again. After that, the program simply goes on.', vars: { answers: '["4", "two"]', answer: '"two"' }, out: 'Next, please' },
      ],
    },
    {
      kind: 'code',
      heading: 'Refuse a bad value',
      language: 'java',
      code: `static int postage(int kilos) {
    if (kilos <= 0) {
        throw new IllegalArgumentException("kilos must be above 0: " + kilos);
    }
    return 5 + kilos;
}

System.out.println(postage(3));   // 8
try {
    System.out.println(postage(-2));
} catch (IllegalArgumentException e) {
    System.out.println("Sorry: " + e.getMessage());   // Sorry: kilos must be above 0: -2
}`,
      caption: 'throw stops the method at once, so the return is skipped. IllegalArgumentException is the ready-made class for a bad value. getMessage() gives back the text that you put in.',
    },
    {
      kind: 'code',
      heading: 'A kind of your own',
      language: 'java',
      code: `class ParcelTooHeavyException extends RuntimeException {
    ParcelTooHeavyException(String message) {
        super(message);
    }
}
static int postage(int kilos) {
    if (kilos <= 0) throw new IllegalArgumentException("kilos must be above 0: " + kilos);
    if (kilos > 30) throw new ParcelTooHeavyException(kilos + " kilos is over the limit of 30");
    return 5 + kilos;
}
try {
    System.out.println(postage(45));
} catch (ParcelTooHeavyException e) {
    System.out.println("Sorry: " + e.getMessage());
}`,
      caption: 'The new class extends RuntimeException, and super(message) hands the text on to it. That is all it needs. Write your own class when the caller should treat this problem in its own way.',
    },
    {
      kind: 'text',
      heading: 'Checked and unchecked',
      body: 'Java has two groups of exceptions.\n\nAn [[unchecked exception]] extends `RuntimeException`. `NumberFormatException` and `NullPointerException` are examples. You may catch them, but you do not have to.\n\nA [[checked exception]] extends `Exception`, but not `RuntimeException`. The best-known one is `IOException`: something went wrong with a file. Java makes you choose. **Catch** it, or **announce** it with `throws IOException` behind the method name.\n\nThe idea behind it: even a perfect program can meet a missing file. So the reader should know that it may happen.',
    },
    {
      kind: 'code',
      heading: 'Not caught and not announced: this does not build',
      language: 'java',
      code: `static List<String> guests() {
    return Files.readAllLines(Path.of("guests.txt"));
}
// error: unreported exception IOException; must be caught or declared to be thrown`,
      caption: 'This does not build. Write static List<String> guests() throws IOException, and the caller has to deal with it.',
    },
    {
      kind: 'code',
      heading: 'Your two choices',
      language: 'java',
      code: `// Announce it: now the caller has to deal with it
static List<String> guests() throws IOException {
    return Files.readAllLines(Path.of("guests.txt"));
}

// Catch it: deal with it here
static void showGuests() {
    try {
        System.out.println(guests());
    } catch (IOException e) {
        System.out.println("Cannot read " + e.getMessage());
    }
}

showGuests();   // Cannot read guests.txt`,
      caption: 'There is no file guests.txt, so guests() passes the exception on. showGuests() catches it and tells the user. For a missing file, the message is the name of the file.',
    },
    {
      kind: 'code',
      heading: 'Writing and reading a file',
      language: 'java',
      code: `import java.io.IOException;
import java.nio.file.*;
import java.util.List;

public class Main {
    public static void main(String[] args) throws IOException {
        Path file = Path.of("shopping.txt");
        Files.writeString(file, "milk\\neggs\\n");       // makes or replaces the file
        System.out.println(Files.exists(file));         // true
        List<String> lines = Files.readAllLines(file);  // one item for each line
        System.out.println(lines);                      // [milk, eggs]
    }
}`,
      caption: 'A plain name means the folder in which the program runs. \\n ends a line. writeString throws away what was in the file before.',
    },
    {
      kind: 'code',
      heading: 'Write a list, one item on each line',
      language: 'java',
      code: `List<Integer> scores = List.of(7, 12);

String text = "";
for (Integer score : scores) {
    text += score + "\\n";          // the number, then the end of the line
}
Path file = Path.of("scores.txt");
Files.writeString(file, text);
System.out.println(Files.readAllLines(file));   // [7, 12]`,
      caption: 'First build the whole text, then write it once. With writeString inside the loop, only the last score would be left.',
    },
    {
      kind: 'code',
      heading: 'Cut a line into parts',
      language: 'java',
      code: `String line = "fern=3";
String[] parts = line.split("=");         // cut at every =
System.out.println(parts[0]);             // fern
int count = Integer.parseInt(parts[1]);   // the text "3" becomes the number 3
System.out.println(count + 1);            // 4

System.out.println("cactus".split("=").length);   // 1: there is no = in it`,
      caption: 'split gives back an array of texts. Ask for its length before you use parts[1], because a broken line may have only one part.',
    },
    {
      kind: 'trace',
      heading: 'A file with a broken line',
      intro: 'People change files by hand, so expect mistakes in them. This file counts plants, and one line has no number.',
      language: 'java',
      code: `Path file = Path.of("plants.txt");
Files.writeString(file, "fern=3\\ncactus\\nivy=5\\n");
int total = 0;
for (String line : Files.readAllLines(file)) {
    String[] parts = line.split("=");
    if (parts.length != 2) {
        System.out.println("Skipped: " + line);
        continue;
    }
    total += Integer.parseInt(parts[1]);
}
System.out.println("Total: " + total);`,
      steps: [
        { line: 1, say: 'A Path only holds the name. Nothing is read yet.', vars: { file: 'plants.txt' } },
        { line: 2, say: 'Write three lines, so that we have a file to read.', vars: { file: 'plants.txt' } },
        { line: 3, say: 'Start counting at 0.', vars: { file: 'plants.txt', total: '0' } },
        { line: 5, say: 'The first line is cut at the = sign. There are two parts.', vars: { file: 'plants.txt', total: '0', line: '"fern=3"', parts: '["fern", "3"]' } },
        { line: 10, say: 'The second part is text, so turn it into a number first.', vars: { file: 'plants.txt', total: '3', line: '"fern=3"', parts: '["fern", "3"]' } },
        { line: 5, say: 'The next line has no = sign, so there is only one part.', vars: { file: 'plants.txt', total: '3', line: '"cactus"', parts: '["cactus"]' } },
        { line: 7, say: 'Say which line is broken. Then `continue` skips the rest of this round and goes to the next line.', vars: { file: 'plants.txt', total: '3', line: '"cactus"', parts: '["cactus"]' }, out: 'Skipped: cactus' },
        { line: 10, say: 'The last line is fine again. One bad line did not cost us the rest.', vars: { file: 'plants.txt', total: '8', line: '"ivy=5"', parts: '["ivy", "5"]' } },
        { line: 12, say: 'Print the total.', vars: { file: 'plants.txt', total: '8' }, out: 'Total: 8' },
      ],
    },
    {
      kind: 'code',
      heading: 'Close what you open',
      language: 'java',
      code: `Path file = Path.of("diary.txt");
Files.writeString(file, "Monday: rain\\nTuesday: sun\\n");

try (Scanner in = new Scanner(file)) {
    while (in.hasNextLine()) {            // is there another line?
        System.out.println(in.nextLine());
    }
}                                         // Java closes the file here`,
      caption: 'readAllLines opens and closes the file by itself. A Scanner keeps it open, which is handy for a very big file. This try-with-resources closes it, also when something goes wrong.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never leave a catch block empty',
      body: '`catch (IOException e) { }` makes the message go away, not the problem. The program goes on with wrong or missing data, and nobody knows why.\n\nCatch a problem only where you can do something useful: ask again, skip one line, or tell the user. Otherwise, let it go to the caller.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Several catch blocks',
      body: 'You may write more than one `catch`. Java takes the first one that fits, so put the most exact kind on top.\n\nFor example, `NoSuchFileException` is a kind of `IOException`. Catch it first to say "there is no such file". Then catch `IOException` for all other trouble.',
    },
    {
      kind: 'summary',
      points: [
        'An exception stops the normal steps. It goes up from caller to caller until a catch fits.',
        'In a stack trace, look for the first line that names a file of your own.',
        'Refuse bad values with throw and a message that shows the value.',
        'A checked exception must be caught, or announced with throws. An unchecked one need not be.',
        'Files.readAllLines and Files.writeString read and write small files. Expect broken lines.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `catch (Exception e)` around everything.', why: 'It also catches mistakes in your own code, such as a null, and hides them.', fix: 'Name the kind you expect, such as `NumberFormatException`.' },
    { mistake: 'Putting one try around a whole loop.', why: 'The first broken line jumps out of the loop, and all lines after it are lost.', fix: 'Put the try inside the loop, around the work for one line.' },
    { mistake: 'Writing `new IllegalArgumentException("...")` without `throw`.', why: 'That only makes the object. Nothing happens, and the bad value goes on.', fix: 'Write `throw new IllegalArgumentException("...")`.' },
  ],
  realWorld: [
    'Banks read files with thousands of payments every night. One broken line is put aside, and the rest goes on.',
    'Company systems write each stack trace to a log, so that a developer can find the line the next morning.',
    'Many programs read their settings from a small text file when they start.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'ticket-desk',
      title: 'Warm-Up: The Ticket Desk',
      brief: 'Three small methods for the desk of a theatre: catch a problem, refuse a bad value, and write a file.',
      difficulty: 2,
      xp: 50,
      hints: [
        'Put the finished return line between the braces of `try { ... }`.',
        'Below the try comes `catch (NumberFormatException e) { return 0; }`.',
        'For job 2: `if (tickets < 1) { throw new IllegalArgumentException("at least 1 ticket"); }`. It stands above the return.',
        'For job 3: `Files.writeString(Path.of("ticket.txt"), text);`.',
      ],
      starter: [
        {
          name: 'Desk.java',
          source: `import java.io.IOException;
import java.nio.file.*;

public class Desk {

    // 1. This stops the program when the text is not a number, such as "ten".
    //    Put the line in a try. Catch the NumberFormatException, and give back 0 there.
    public static int toNumber(String text) {
        return Integer.parseInt(text);
    }

    // 2. Refuse fewer than 1 ticket: throw an IllegalArgumentException
    //    with the message "at least 1 ticket".
    public static int price(int tickets) {
        return tickets * 8;
    }

    // 3. Write the text to the file ticket.txt.
    public static void print(String text) throws IOException {
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.io.IOException;
import java.nio.file.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int tickets = Desk.toNumber("3");
        System.out.println("Tickets: " + tickets);
        System.out.println("Price: " + Desk.price(tickets));
        Desk.print("Row 4, seat 12");
        System.out.println("Is the file there? " + Files.exists(Path.of("ticket.txt")));
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Desk.java',
          source: `import java.io.IOException;
import java.nio.file.*;

public class Desk {

    // 1. This stops the program when the text is not a number, such as "ten".
    //    Put the line in a try. Catch the NumberFormatException, and give back 0 there.
    public static int toNumber(String text) {
        try {
            return Integer.parseInt(text);
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    // 2. Refuse fewer than 1 ticket: throw an IllegalArgumentException
    //    with the message "at least 1 ticket".
    public static int price(int tickets) {
        if (tickets < 1) {
            throw new IllegalArgumentException("at least 1 ticket");
        }
        return tickets * 8;
    }

    // 3. Write the text to the file ticket.txt.
    public static void print(String text) throws IOException {
        Files.writeString(Path.of("ticket.txt"), text);
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.io.IOException;
import java.nio.file.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int tickets = Desk.toNumber("3");
        System.out.println("Tickets: " + tickets);
        System.out.println("Price: " + Desk.price(tickets));
        Desk.print("Row 4, seat 12");
        System.out.println("Is the file there? " + Files.exists(Path.of("ticket.txt")));
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'toNumber still turns the text 12 into the number 12', assert: 'Check.same(12, Desk.toNumber("12"))' },
        { id: 't2', description: 'toNumber gives back 0 for the text ten, and the program does not stop', assert: 'Check.same(0, Desk.toNumber("ten"))' },
        { id: 't3', description: 'price refuses 0 tickets, with the message "at least 1 ticket"', assert: '{ try { return Check.same("an IllegalArgumentException", "the price " + Desk.price(0)); } catch (IllegalArgumentException e) { return Check.same("at least 1 ticket", e.getMessage()); } }' },
        { id: 't4', description: 'One ticket costs 8 euros, and three cost 24', assert: 'Check.same(8, Desk.price(1)) && Check.same(24, Desk.price(3))' },
        { id: 't5', description: 'print writes the text to ticket.txt', assert: '{ var file = java.nio.file.Path.of("ticket.txt"); java.nio.file.Files.deleteIfExists(file); Desk.print("Row 9"); return Check.same("Row 9", java.nio.file.Files.exists(file) ? java.nio.file.Files.readString(file).strip() : "(there is no file ticket.txt)"); }' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'weather-station',
      title: 'The Weather Station',
      brief: 'A weather station writes one temperature on each line of a file. Sometimes it writes rubbish. Read what is good, skip what is not, and save a clean file.',
      difficulty: 4,
      xp: 140,
      hints: [
        'The constructor of the exception is `public BadReadingException(String message) { super(message); }`.',
        'In `parse`, put `Integer.parseInt(line.strip())` in a try. In its catch, throw a BadReadingException with the line in the message.',
        'In `load`, first ask `Files.exists(Path.of(fileName))`. Put the try and catch **inside** the loop.',
        'In `save`, build one text: add `value + "\\n"` for each value. Then use `Files.writeString`.',
      ],
      support: [
        { name: 'readings.txt', source: '12\n14\nerror\n-3\n\n999\n9\n' },
      ],
      starter: [
        {
          name: 'BadReadingException.java',
          source: `public class BadReadingException extends RuntimeException {
    // 1. Write a constructor that takes a message
    //    and hands it to super.
}
`,
        },
        {
          name: 'Readings.java',
          source: `import java.io.IOException;
import java.nio.file.*;
import java.util.*;

public class Readings {
    // 2. Turn one line into a temperature. Spaces around it are fine.
    //    Throw a BadReadingException when it is not a whole number,
    //    or when it is below -90 or above 60.
    //    The message must contain the line.
    public static int parse(String line) {
        return 0;
    }

    // 3. Read all good temperatures from the file, and skip the bad lines.
    //    If the file does not exist, give back an empty list.
    public static List<Integer> load(String fileName) throws IOException {
        return new ArrayList<>();
    }

    // 4. Write the temperatures to the file, one on each line.
    public static void save(String fileName, List<Integer> values) throws IOException {
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.io.IOException;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        List<Integer> good = Readings.load("readings.txt");
        System.out.println("Good readings: " + good);
        Readings.save("clean.txt", good);
        System.out.println("Read back: " + Readings.load("clean.txt"));
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'BadReadingException.java',
          source: `public class BadReadingException extends RuntimeException {
    // 1. Write a constructor that takes a message
    //    and hands it to super.
    public BadReadingException(String message) {
        super(message);
    }
}
`,
        },
        {
          name: 'Readings.java',
          source: `import java.io.IOException;
import java.nio.file.*;
import java.util.*;

public class Readings {
    // 2. Turn one line into a temperature. Spaces around it are fine.
    //    Throw a BadReadingException when it is not a whole number,
    //    or when it is below -90 or above 60.
    //    The message must contain the line.
    public static int parse(String line) {
        int value;
        try {
            value = Integer.parseInt(line.strip());
        } catch (NumberFormatException e) {
            throw new BadReadingException("not a number: " + line);
        }
        if (value < -90 || value > 60) {
            throw new BadReadingException("not a real temperature: " + line);
        }
        return value;
    }

    // 3. Read all good temperatures from the file, and skip the bad lines.
    //    If the file does not exist, give back an empty list.
    public static List<Integer> load(String fileName) throws IOException {
        List<Integer> good = new ArrayList<>();
        Path file = Path.of(fileName);
        if (!Files.exists(file)) {
            return good;
        }
        for (String line : Files.readAllLines(file)) {
            try {
                good.add(parse(line));
            } catch (BadReadingException e) {
                System.out.println("Skipped, " + e.getMessage());
            }
        }
        return good;
    }

    // 4. Write the temperatures to the file, one on each line.
    public static void save(String fileName, List<Integer> values) throws IOException {
        String text = "";
        for (Integer value : values) {
            text += value + "\\n";
        }
        Files.writeString(Path.of(fileName), text);
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.io.IOException;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        List<Integer> good = Readings.load("readings.txt");
        System.out.println("Good readings: " + good);
        Readings.save("clean.txt", good);
        System.out.println("Read back: " + Readings.load("clean.txt"));
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'parse turns a line into a number, also with spaces around it and at the limits -90 and 60', assert: 'Check.same("21 -7 -90 60", Readings.parse("21") + " " + Readings.parse("  -7 ") + " " + Readings.parse("-90") + " " + Readings.parse("60"))' },
        { id: 't2', description: 'parse throws a BadReadingException for text, an empty line, 61 and -91', assert: '{ for (String bad : List.of("warm", "", "61", "-91")) { String got; try { got = "the number " + Readings.parse(bad); } catch (BadReadingException e) { continue; } catch (RuntimeException e) { got = "a " + e.getClass().getSimpleName(); } return Check.same("a BadReadingException for the line [" + bad + "]", got); } return true; }' },
        { id: 't3', description: 'The message of the exception contains the line', assert: '{ for (String bad : List.of("warm", "777")) { try { Readings.parse(bad); return Check.same("an exception for " + bad, "no exception"); } catch (BadReadingException e) { if (e.getMessage() == null || !e.getMessage().contains(bad)) return Check.same("a message with " + bad + " in it", e.getMessage()); } } return true; }' },
        { id: 't4', description: 'load keeps every good line, also those after a bad one', assert: '{ java.nio.file.Files.writeString(java.nio.file.Path.of("check_load.txt"), "5\\nbroken\\n8\\n\\n200\\n-1\\n"); return Check.same(List.of(5, 8, -1), Readings.load("check_load.txt")); }' },
        { id: 't5', description: 'load gives an empty list when there is no such file', assert: 'Check.same(List.of(), Readings.load("no_such_file.txt"))' },
        { id: 't6', description: 'save writes one temperature on each line, and replaces what was there', assert: '{ var p = java.nio.file.Path.of("check_save.txt"); java.nio.file.Files.writeString(p, "old\\nold\\nold\\nold\\n"); Readings.save("check_save.txt", List.of(3, -4, 15)); return Check.same(List.of("3", "-4", "15"), java.nio.file.Files.readAllLines(p)); }' },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'java',
      id: 'charity-run',
      title: 'Bug Hunt: The Charity Run',
      brief: 'A school collected money with a run. The file donations.txt has one gift on each line, such as Kim=20. The program says the total is 35, but the good lines add up to 60.',
      difficulty: 4,
      xp: 120,
      hints: [
        'Look at the output: which line is the last one that was read? What happens to the loop when a line is broken?',
        'Move the try and its catch inside the loop, around the work for one line.',
        'In `toEuros`, an exception is made for a gift below 1. Is it also thrown?',
        'Delete the empty catch. The method already says `throws IOException`.',
      ],
      support: [
        { name: 'donations.txt', source: 'Kim=20\nAda=15\nBo=ten\nTess=-5\nOmar=25\n' },
      ],
      starter: [
        {
          name: 'Donations.java',
          source: `import java.io.IOException;
import java.nio.file.*;

public class Donations {
    // Gives back the euros on one line, such as Kim=20.
    // A broken line, or a gift below 1, is an IllegalArgumentException.
    // (A NumberFormatException is one kind of IllegalArgumentException.)
    public static int toEuros(String line) {
        String[] parts = line.split("=");
        if (parts.length != 2) {
            throw new IllegalArgumentException("no amount: " + line);
        }
        int euros = Integer.parseInt(parts[1]);
        if (euros < 1) {
            new IllegalArgumentException("amount below 1: " + line);
        }
        return euros;
    }

    // Adds up all good lines, and skips the broken ones.
    // If the file is missing, the caller must get the IOException.
    public static int total(String fileName) throws IOException {
        int sum = 0;
        try {
            for (String line : Files.readAllLines(Path.of(fileName))) {
                sum += toEuros(line);
            }
        } catch (IllegalArgumentException e) {
            System.out.println("Skipped, " + e.getMessage());
        } catch (IOException e) {
        }
        return sum;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.io.IOException;

public class Main {
    public static void main(String[] args) throws IOException {
        System.out.println("Total: " + Donations.total("donations.txt") + " euros");
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Donations.java',
          source: `import java.io.IOException;
import java.nio.file.*;

public class Donations {
    // Gives back the euros on one line, such as Kim=20.
    // A broken line, or a gift below 1, is an IllegalArgumentException.
    // (A NumberFormatException is one kind of IllegalArgumentException.)
    public static int toEuros(String line) {
        String[] parts = line.split("=");
        if (parts.length != 2) {
            throw new IllegalArgumentException("no amount: " + line);
        }
        int euros = Integer.parseInt(parts[1]);
        if (euros < 1) {
            throw new IllegalArgumentException("amount below 1: " + line);
        }
        return euros;
    }

    // Adds up all good lines, and skips the broken ones.
    // If the file is missing, the caller must get the IOException.
    public static int total(String fileName) throws IOException {
        int sum = 0;
        for (String line : Files.readAllLines(Path.of(fileName))) {
            try {
                sum += toEuros(line);
            } catch (IllegalArgumentException e) {
                System.out.println("Skipped, " + e.getMessage());
            }
        }
        return sum;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.io.IOException;

public class Main {
    public static void main(String[] args) throws IOException {
        System.out.println("Total: " + Donations.total("donations.txt") + " euros");
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'Good lines after a broken one are counted too', assert: '{ java.nio.file.Files.writeString(java.nio.file.Path.of("check_a.txt"), "Ann=10\\nnothing\\nBob=x\\nCas=7\\n"); return Check.same(17, Donations.total("check_a.txt")); }' },
        { id: 't2', description: 'toEuros throws an IllegalArgumentException for 0 and for -5', assert: 'Check.throwsA(IllegalArgumentException.class, () -> Donations.toEuros("Ann=0")) && Check.throwsA(IllegalArgumentException.class, () -> Donations.toEuros("Ann=-5"))' },
        { id: 't3', description: 'A gift below 1 does not change the total', assert: '{ java.nio.file.Files.writeString(java.nio.file.Path.of("check_b.txt"), "Ann=10\\nBob=-4\\nCas=1\\n"); return Check.same(11, Donations.total("check_b.txt")); }' },
        { id: 't4', description: 'A missing file gives the caller an IOException, not a total of 0', assert: 'Check.throwsA(java.io.IOException.class, () -> Donations.total("no_such_file.txt"))' },
        { id: 't5', description: 'The whole program says Total: 60 euros', assert: 'Check.run("Main").contains("Total: 60 euros")' },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'There were three mistakes:\n\n- The try was around the whole loop. The first broken line jumped out of it, and Omar was never counted. Now each line has its own try.\n- `new IllegalArgumentException(...)` stood there without `throw`. The exception was made, and nothing happened with it.\n- The empty catch hid a missing file. The total was 0, as if nobody had given anything. Now the caller gets the exception.',
    },
    {
      kind: 'order',
      id: 'fall-and-net',
      title: 'What Runs When?',
      brief: 'A try block reads two lines and turns each into a number. The second line is broken. Put what happens in order.',
      difficulty: 2,
      xp: 60,
      hints: ['The rest of the try block is skipped after a problem.', 'finally runs before the program goes on.'],
      items: [
        { id: 'first', label: 'Line 1 becomes a number' },
        { id: 'throw', label: 'Line 2 throws a NumberFormatException' },
        { id: 'catch', label: 'The catch block prints a message' },
        { id: 'finally', label: 'The finally block runs' },
        { id: 'after', label: 'The code below the whole try runs' },
      ],
      orderingRules: [
        { before: 'first', after: 'throw', reason: 'Line 1 is good, and it comes first.' },
        { before: 'throw', after: 'catch', reason: 'There is nothing to catch before something is thrown.' },
        { before: 'catch', after: 'finally', reason: 'finally runs after the try or the catch is done.' },
        { before: 'finally', after: 'after', reason: 'The program only goes on when finally has finished.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Falls, Nets and Files',
      brief: 'Follow the exception, and choose who should deal with it.',
      difficulty: 4,
      xp: 100,
      hints: ['After a throw, jump straight to the catch that fits.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `try {
    System.out.print("A");
    int n = Integer.parseInt("x");
    System.out.print("B");
} catch (NumberFormatException e) {
    System.out.print("C");
} finally {
    System.out.print("D");
}`,
          options: [
            { id: 'a', text: 'ABCD', feedback: 'Line 3 throws, so the B is skipped.' },
            { id: 'b', text: 'AC', feedback: 'finally always runs, also after a catch.' },
            { id: 'c', text: 'ACD' },
            { id: 'd', text: 'CD', feedback: 'The A was printed before anything went wrong.' },
          ],
          correct: ['c'], explanation: 'A is printed, then `parseInt` throws. The catch prints C, and finally prints D.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading', prompt: 'In which file and line do you look first?', codeLanguage: 'text',
          code: `Exception in thread "main" java.lang.NumberFormatException: For input string: "ten"
    at java.base/java.lang.Integer.parseInt(Integer.java:565)
    at Prices.read(Prices.java:14)
    at Main.main(Main.java:6)`,
          options: [
            { id: 'a', text: 'Integer.java, line 565', feedback: 'That is code from Java itself. It only noticed the bad text.' },
            { id: 'b', text: 'Prices.java, line 14' },
            { id: 'c', text: 'Main.java, line 6', feedback: 'That line made the call. Look there next, if Prices is fine.' },
          ],
          correct: ['b'], explanation: 'Go down from the top until you meet the first file of your own.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `int sum = 0;
for (String s : List.of("5", "?", "2")) {
    try {
        sum += Integer.parseInt(s);
    } catch (NumberFormatException e) {
        sum += 10;
    }
}
System.out.println(sum);`,
          accept: ['17'], explanation: 'The try is inside the loop, so the loop goes on. 5 + 10 + 2 is 17.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario', prompt: 'The compiler says "unreported exception IOException; must be caught or declared to be thrown". What are your two choices?',
          options: [
            { id: 'a', text: 'Catch it, or write `throws IOException` behind the method name' },
            { id: 'b', text: 'Make the file first, or give it another name', feedback: 'The compiler does not look at files. It asks what your code does if there is trouble.' },
            { id: 'c', text: 'Use an empty catch, or remove the line', feedback: 'An empty catch would build, but it hides the problem.' },
          ],
          correct: ['a'], explanation: 'IOException is a checked exception. You handle it here, or you leave it to the caller.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: 'What does `Files.writeString(file, text)` do when the file already exists?',
          options: [
            { id: 'a', text: 'It adds the text at the end', feedback: 'Then the old lines would stay. They do not.' },
            { id: 'b', text: 'It throws an exception', feedback: 'An existing file is no problem for it.' },
            { id: 'c', text: 'It replaces everything that was in the file' },
          ],
          correct: ['c'], explanation: 'The old content is gone. Read the file first if you want to keep something.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept', prompt: 'You write `class SoldOutException extends RuntimeException`. What is true?',
          options: [
            { id: 'a', text: 'Every method that throws it must say so with throws', feedback: 'That is the rule for checked exceptions, such as IOException.' },
            { id: 'b', text: 'It is unchecked: callers may catch it, but they do not have to' },
            { id: 'c', text: 'Nobody can catch it', feedback: 'You catch it like any other: `catch (SoldOutException e)`.' },
          ],
          correct: ['b'], explanation: 'Everything that extends RuntimeException is unchecked.',
        },
      ],
    },
  ],
  masteryRequires: ['weather-station', 'quiz'],
};

export const javaDataLessons: Record<string, Lesson> = {
  'java.collections': collections,
  'java.generics': generics,
  'java.equality': equality,
  'java.null-optional': nullOptional,
  'java.exceptions-files': exceptionsFiles,
};
