import type { Lesson } from '../types';
import { codeHas, found, printsLine } from './java-kit';

/**
 * Lessons for: java.classes, java.constructors, java.interfaces, java.inheritance, java.records-enums.
 *
 * Written for complete beginners (docs/product/content-style-guide.md, "Java lessons").
 * npm run check:java runs every program here with a real JDK.
 */

/* ================================================================== */
/* java.classes                                                         */
/* ================================================================== */

const classes: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Write a class with fields and methods.' },
    { id: 'o2', text: 'Make objects with new, and give each one its own values.' },
    { id: 'o3', text: 'Say which value a field has before you give it one.' },
    { id: 'o4', text: 'Predict what happens when two variables point at the same object.' },
    { id: 'o5', text: 'Decide whether something is static or belongs to one object.' },
  ],
  newTerms: [
    { term: 'class', plain: 'A plan for a kind of thing. It says what each thing knows and what it can do.', concept: 'java-classes' },
    { term: 'object', plain: 'One real thing made from a class. You can make as many as you need.' },
    { term: 'field', plain: 'A variable that belongs to an object. Every object has its own copy.' },
    { term: 'null', plain: 'The value that means "no object here". A text field starts with it.' },
    { term: 'this', plain: 'Inside a method: the object that the method was called on.' },
    { term: 'static', plain: 'Belongs to the class itself, so there is only one, however many objects you make.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'One building plan, many houses',
      intro: 'A builder draws a plan once. Then the same plan can become one house, or a whole street.',
      pairs: [
        { icon: '📐', everyday: 'The plan on paper', idea: 'The [[class]]: it says what every house has' },
        { icon: '🏠', everyday: 'A real house, built from the plan', idea: 'An [[object]], made with `new`' },
        { icon: '🎨', everyday: 'The colour of this house', idea: 'A [[field]]: each object has its own value' },
        { icon: '🚪', everyday: 'Opening the door of this house', idea: 'A method: something this object can do' },
        { icon: '📮', everyday: 'A note with the address of the house', idea: 'A variable: it tells you where the object is' },
      ],
      limits: 'Building a house takes months. Java makes an object in far less than a second, and clears it away when nothing uses it.',
    },
    {
      kind: 'text',
      heading: 'Why make your own kind of thing?',
      body: 'Think of a shop that rents out bikes. Each bike has a colour and a number of kilometres.\n\nYou could keep one array of colours and another of kilometres. Then you have to keep both in step, all the time.\n\nA [[class]] puts together what belongs together. After that, `Bike` is a type, just like `int` or `String`.\n\nSo far, your classes only held `static` methods. Now a class becomes a plan for [[object|objects]].',
    },
    {
      kind: 'code',
      heading: 'The plan, and one bike',
      language: 'java',
      code: `class Bike {
    String colour;   // every bike has a colour
    int km;          // and a number of kilometres
}

Bike first = new Bike();     // make a bike
first.colour = "red";        // give it a colour
first.km = 120;
System.out.println(first.colour + ", " + first.km + " km");`,
      caption: 'The two variables inside the class are fields. `new Bike()` makes an object. The dot reaches into it.',
    },
    {
      kind: 'steps',
      heading: 'One line, piece by piece: Bike first = new Bike();',
      steps: [
        { title: '`Bike`', detail: 'The type of the variable, like `int` or `String`. This one is a type that you made.' },
        { title: '`first`', detail: 'The name of the variable. You choose it.' },
        { title: '`new`', detail: 'Makes a new object from the plan. You have seen it in `new Scanner(System.in)`.' },
        { title: '`Bike()`', detail: 'Which plan to use. The brackets are empty, because this plan needs nothing from you yet.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Where does each part go?',
      body: 'The class `Bike` stands on its own, outside `Main`. The lines after it belong in the main method.\n\nThe short examples here leave out `Main`, as before. The first trace below shows a whole program.',
    },
    {
      kind: 'text',
      heading: 'What is different from JavaScript?',
      body: 'In JavaScript you can write an object directly, and add anything to it later. In Java, the class decides.\n\n- Every `Bike` has exactly the [[field|fields]] that the class lists.\n- Each field has a type, and Java checks it.\n- `first.color = "red"` does not build, because the field is called `colour`.\n\nSo a spelling mistake shows up before the program starts.',
    },
    {
      kind: 'code',
      heading: 'Fields have a value from the start',
      language: 'java',
      code: `class Bike {
    String colour;
    int km;
    double price;
    boolean rented;
}

Bike fresh = new Bike();
System.out.println(fresh.km);       // 0
System.out.println(fresh.price);    // 0.0
System.out.println(fresh.rented);   // false
System.out.println(fresh.colour);   // null`,
      caption: 'Numbers start at zero, and a boolean starts as false. Text and other objects start as null.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'null has no methods',
      body: 'A text field that nobody filled holds [[null]]. There is no text behind it.\n\nPrinting it is fine: you see the word null. But `fresh.colour.length()` stops the program with a `NullPointerException`. The message says which part was null.\n\nOnly fields get a first value for free. A variable inside a method does not: Java refuses to build until you give it one.',
    },
    {
      kind: 'code',
      heading: 'Methods that belong to an object',
      language: 'java',
      code: `class Bike {
    String colour;
    int km;

    void ride(int distance) {      // no static here
        km = km + distance;        // the km of this one bike
    }

    void paint(String colour) {
        this.colour = colour;      // field = what came in
    }
}

Bike first = new Bike();
first.paint("green");
first.ride(12);
System.out.println(first.colour + " " + first.km);   // green 12`,
      caption: 'You call the method on an object: the object comes first, then a dot.',
    },
    {
      kind: 'text',
      heading: 'The word this',
      body: 'In `first.ride(12)`, the object before the dot is `first`. Inside the method, that object is called [[this]].\n\nMost of the time you can leave it out. `km` and `this.km` mean the same field.\n\nYou need it when something else has the same name. In `paint`, the word `colour` alone means the value that came in. `this.colour` means the field.',
    },
    {
      kind: 'trace',
      heading: 'Two bikes, two sets of fields',
      intro: 'Watch how a ride on one bike leaves the other one alone.',
      language: 'java',
      code: `class Bike {
    String colour;
    int km;

    void ride(int distance) {
        km = km + distance;
    }
}

public class Main {
    public static void main(String[] args) {
        Bike first = new Bike();
        first.colour = "red";
        Bike second = new Bike();
        second.colour = "blue";
        first.ride(12);
        System.out.println(first.km);
        System.out.println(second.km);
    }
}`,
      steps: [
        { line: 12, say: 'Java makes a bike from the plan. Its fields get their first values.', vars: { first: 'Bike: colour null, km 0' } },
        { line: 13, say: 'This bike gets a colour.', vars: { first: 'Bike: colour "red", km 0' } },
        { line: 14, say: '`new` runs again, so there is a second bike with its own fields.', vars: { first: 'Bike: colour "red", km 0', second: 'Bike: colour null, km 0' } },
        { line: 15, say: 'Only the second bike turns blue.', vars: { first: 'Bike: colour "red", km 0', second: 'Bike: colour "blue", km 0' } },
        { line: 16, say: 'Call `ride` on the first bike, with 12.', vars: { first: 'Bike: colour "red", km 0', second: 'Bike: colour "blue", km 0' } },
        { line: 6, say: 'Inside the method, `km` is the field of the first bike. It becomes 12.', vars: { distance: '12', this: 'Bike: colour "red", km 12' } },
        { line: 17, say: 'The first bike has moved.', vars: { first: 'Bike: colour "red", km 12', second: 'Bike: colour "blue", km 0' }, out: '12' },
        { line: 18, say: 'The second bike has not.', vars: { first: 'Bike: colour "red", km 12', second: 'Bike: colour "blue", km 0' }, out: '0' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Two variables, one bike',
      intro: 'A variable holds the way to an object, not the object itself. You know this from JavaScript.',
      language: 'java',
      code: `Bike mine = new Bike();
Bike yours = mine;
yours.km = 40;
System.out.println(mine.km);
yours = new Bike();
System.out.println(yours.km);

class Bike {
    int km;
}`,
      steps: [
        { line: 1, say: 'One bike is made. `mine` points at it.', vars: { mine: 'bike 1 (km 0)' } },
        { line: 2, say: 'There is no `new` here, so there is no new bike. Both variables point at bike 1.', vars: { mine: 'bike 1 (km 0)', yours: 'bike 1 (km 0)' } },
        { line: 3, say: 'Change the bike through one variable. The other one sees it too.', vars: { mine: 'bike 1 (km 40)', yours: 'bike 1 (km 40)' } },
        { line: 4, say: 'It is the same bike, so this prints 40.', vars: { mine: 'bike 1 (km 40)', yours: 'bike 1 (km 40)' }, out: '40' },
        { line: 5, say: 'Now `new` makes a second bike. `yours` points at that one from here on.', vars: { mine: 'bike 1 (km 40)', yours: 'bike 2 (km 0)' } },
        { line: 6, say: 'Bike 2 has not moved yet.', vars: { mine: 'bike 1 (km 40)', yours: 'bike 2 (km 0)' }, out: '0' },
      ],
    },
    {
      kind: 'code',
      heading: 'static: one for the whole class',
      language: 'java',
      code: `class Bike {
    static int pricePerHour = 4;   // one number, for all bikes
    int hours;                     // one number for each bike

    int cost() {
        return hours * pricePerHour;
    }
}

Bike first = new Bike();
first.hours = 3;
Bike.pricePerHour = 5;             // the price goes up for every bike
System.out.println(first.cost());  // 15`,
      caption: 'Use the class name for something static: Bike.pricePerHour. Use an object for the rest: first.hours.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Which bike do you mean?',
      body: 'Sooner or later you see this message: "non-static method ride(int) cannot be referenced from a static context".\n\n`main` is [[static]], so it does not belong to any object. If you write only `ride(12)` there, Java cannot know which bike should move.\n\nDo not add `static` to `ride`. Make a bike, and call the method on it: `first.ride(12)`.',
    },
    {
      kind: 'text',
      heading: 'One class, one file',
      body: 'In real projects, most classes have a file of their own. `Bike` lives in Bike.java, and `Main` lives in Main.java.\n\nYou do not have to connect the two. Files in the same folder can use each other\'s classes right away.\n\nThe labs below have more than one file. Click the tabs above the editor to switch between them.',
    },
    {
      kind: 'steps',
      heading: 'Try it on your computer',
      steps: [
        { title: 'Make a new folder with two files', detail: 'Put a class `Bike` in Bike.java. Put `Main`, with a main method that uses a bike, in Main.java.' },
        { title: 'Build only Main', detail: 'Type `javac Main.java`. The compiler sees that Main needs Bike, and builds that too.' },
        { title: 'Look at the folder', detail: 'You find two built files: Main.class and Bike.class.' },
        { title: 'Run it', detail: 'Type `java Main`.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'A class is a plan. new makes an object from it.',
        'Each object has its own copy of the fields. They start as 0, false or null.',
        'A method without static works on the object before the dot. Inside, that object is this.',
        'Copying a variable does not copy the object. Both variables point at the same one.',
        'static means one for the whole class.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Adding `static` to a field to make an error message go away.', why: 'Then all objects share one value, and they overwrite each other.', fix: 'Take `static` away again, and use the field through an object.' },
    { mistake: 'Writing `Bike second = first;` to get a second bike.', why: 'Without `new` there is still only one bike, with two names.', fix: 'Write `new Bike()`, then fill in the fields.' },
    { mistake: 'Using a text field before it has a value.', why: 'It holds null, so calling a method on it stops the program.', fix: 'Give the field a value right after you make the object.' },
  ],
  realWorld: [
    'A web shop has classes such as Product, Customer and Order. Every order you place becomes an object.',
    'In a game, one Enemy class can become a hundred enemies, each with its own health.',
    'Java\'s own `Scanner` is a class too. You have been making objects from it with `new` already.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'first-object',
      title: 'Warm-Up: A Growing Plant',
      brief: 'Your first class of your own. Give a plant a height, let it grow, then make one. Use the tabs to switch between the two files.',
      difficulty: 1,
      xp: 50,
      hints: [
        'A field is a variable inside the class, above the methods: `int height;`.',
        'In `grow`, change the field: `height = height + cm;`.',
        'In Main.java, make the object first: `Plant rose = new Plant();`.',
        'Call the method on the object: `rose.grow(5);`. Then print `rose.height`.',
      ],
      starter: [
        {
          name: 'Plant.java',
          source: `class Plant {
    // 1. Add a field for a whole number, called height.

    // 2. Add cm to the height of this plant.
    void grow(int cm) {
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        System.out.println("My garden");

        // 3. Make a Plant and call it rose.

        // 4. Let the rose grow by 5. Then print its height, like this:
        //    Rose: 5
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Plant.java',
          source: `class Plant {
    // 1. Add a field for a whole number, called height.
    int height;

    // 2. Add cm to the height of this plant.
    void grow(int cm) {
        height = height + cm;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        System.out.println("My garden");

        // 3. Make a Plant and call it rose.
        Plant rose = new Plant();

        // 4. Let the rose grow by 5. Then print its height, like this:
        //    Rose: 5
        rose.grow(5);
        System.out.println("Rose: " + rose.height);
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'A new plant has a field called height, and it is 0', assert: 'Check.same(0, new Plant().height)' },
        { id: 't2', description: 'After grow(5) and grow(3), the height is 8', assert: '{ Plant p = new Plant(); p.grow(5); p.grow(3); return Check.same(8, p.height); }' },
        { id: 't3', description: 'Main.java makes a Plant with new', assert: codeHas('Main.java', ['newPlant()'], 'new Plant() in Main.java', 'no new Plant() in Main.java') },
        { id: 't4', description: 'The program prints Rose: 5', assert: printsLine('Rose:', 'Rose: 5') },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'coffee-card',
      title: 'The Coffee Card',
      brief: 'A café gives every guest a card. Each coffee adds a stamp, and ten stamps make the card full. Finish the class, then use it.',
      difficulty: 2,
      xp: 110,
      hints: [
        'A field is a variable inside the class, but outside every method: `int stamps;`.',
        'In `addStamp`, add one only if the card is not full yet.',
        'In `describe`, glue the parts together: `owner + ": " + stamps + " of 10 stamps"`.',
        'Ben needs a card of his own, so `new CoffeeCard()` must appear twice in Main.java.',
      ],
      starter: [
        {
          name: 'CoffeeCard.java',
          source: `class CoffeeCard {
    String owner;
    // 1. Add a field for a whole number, called stamps.

    // 2. Put one more stamp on this card.
    //    A card with 10 stamps is full and stays at 10.
    void addStamp() {
    }

    // 3. Is this card full?
    boolean isFull() {
        return false;
    }

    // 4. Give back a text like this: Mia: 3 of 10 stamps
    String describe() {
        return "";
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        CoffeeCard mia = new CoffeeCard();
        mia.owner = "Mia";
        mia.addStamp();
        System.out.println(mia.describe());

        // 5. Make a second card for Ben. Give it two stamps.
        //    Then print its description.
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'CoffeeCard.java',
          source: `class CoffeeCard {
    String owner;
    // 1. Add a field for a whole number, called stamps.
    int stamps;

    // 2. Put one more stamp on this card.
    //    A card with 10 stamps is full and stays at 10.
    void addStamp() {
        if (stamps < 10) {
            stamps = stamps + 1;
        }
    }

    // 3. Is this card full?
    boolean isFull() {
        return stamps == 10;
    }

    // 4. Give back a text like this: Mia: 3 of 10 stamps
    String describe() {
        return owner + ": " + stamps + " of 10 stamps";
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        CoffeeCard mia = new CoffeeCard();
        mia.owner = "Mia";
        mia.addStamp();
        System.out.println(mia.describe());

        // 5. Make a second card for Ben. Give it two stamps.
        //    Then print its description.
        CoffeeCard ben = new CoffeeCard();
        ben.owner = "Ben";
        ben.addStamp();
        ben.addStamp();
        System.out.println(ben.describe());
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'A new card has a field called stamps, and it is 0', assert: 'Check.same(0, new CoffeeCard().stamps)' },
        { id: 't2', description: 'Three calls to addStamp give three stamps', assert: '{ CoffeeCard c = new CoffeeCard(); c.addStamp(); c.addStamp(); c.addStamp(); return Check.same(3, c.stamps); }' },
        { id: 't3', description: 'Each card counts its own stamps', assert: '{ CoffeeCard a = new CoffeeCard(); CoffeeCard b = new CoffeeCard(); a.addStamp(); a.addStamp(); b.addStamp(); return Check.same("2 and 1", a.stamps + " and " + b.stamps); }' },
        { id: 't4', description: 'A full card stays at 10 stamps', assert: '{ CoffeeCard c = new CoffeeCard(); for (int i = 0; i < 13; i++) c.addStamp(); return Check.same(10, c.stamps); }' },
        { id: 't5', description: 'isFull is false with 9 stamps and true with 10', assert: '{ CoffeeCard c = new CoffeeCard(); for (int i = 0; i < 9; i++) c.addStamp(); boolean nine = c.isFull(); c.addStamp(); return Check.same("false, then true", nine + ", then " + c.isFull()); }' },
        { id: 't6', description: 'describe gives back the owner and the stamps, such as Zoe: 4 of 10 stamps', assert: '{ CoffeeCard c = new CoffeeCard(); c.owner = "Zoe"; for (int i = 0; i < 4; i++) c.addStamp(); return Check.same("Zoe: 4 of 10 stamps", c.describe()); }' },
        { id: 't7', description: 'The program prints one line for Mia (1 stamp) and one for Ben (2 stamps)', assert: 'Check.same("Mia: 1 of 10 stamps\\nBen: 2 of 10 stamps", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'car-park',
      title: 'Bug Hunt: The Car Park',
      brief: 'A car park has two levels: 10 spaces on the ground and 2 on the roof. Two cars park on the ground and one on the roof. The sign should say 8 and 1, but it does not. Find the two mistakes.',
      difficulty: 3,
      xp: 120,
      hints: [
        'Start in Main.java. How many levels are really made? Count the word `new`.',
        'Then look at the fields in Level.java. Which one do all levels share?',
        'Each level needs its own number of cars, so that field must not be `static`.',
      ],
      starter: [
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Level ground = new Level();
        ground.spaces = 10;

        Level roof = ground;
        roof.spaces = 2;

        ground.carIn();
        ground.carIn();
        roof.carIn();

        System.out.println("Ground: " + ground.free() + " free");
        System.out.println("Roof: " + roof.free() + " free");
    }
}
`,
        },
        {
          name: 'Level.java',
          source: `class Level {
    int spaces;
    static int cars;

    // A car drives in, if there is room.
    void carIn() {
        if (cars < spaces) {
            cars = cars + 1;
        }
    }

    // How many spaces are free on this level?
    int free() {
        return spaces - cars;
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Level ground = new Level();
        ground.spaces = 10;

        Level roof = new Level();
        roof.spaces = 2;

        ground.carIn();
        ground.carIn();
        roof.carIn();

        System.out.println("Ground: " + ground.free() + " free");
        System.out.println("Roof: " + roof.free() + " free");
    }
}
`,
        },
        {
          name: 'Level.java',
          source: `class Level {
    int spaces;
    int cars;

    // A car drives in, if there is room.
    void carIn() {
        if (cars < spaces) {
            cars = cars + 1;
        }
    }

    // How many spaces are free on this level?
    int free() {
        return spaces - cars;
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'The sign says 8 free on the ground and 1 free on the roof', assert: 'Check.same("Ground: 8 free\\nRoof: 1 free", Check.run("Main"))' },
        { id: 't2', description: 'A car on one level does not take a space on another level', assert: '{ Level a = new Level(); a.spaces = 5; Level b = new Level(); b.spaces = 5; a.carIn(); return Check.same("4 and 5", a.free() + " and " + b.free()); }' },
        { id: 't3', description: 'A full level lets no more cars in', assert: '{ Level a = new Level(); a.spaces = 2; a.carIn(); a.carIn(); a.carIn(); return Check.same(0, a.free()); }' },
        { id: 't4', description: 'A new level starts empty, even after cars parked on another one', assert: '{ Level a = new Level(); a.spaces = 3; a.carIn(); a.carIn(); Level b = new Level(); return Check.same(0, b.cars); }' },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'There were two mistakes, and both made the levels share something:\n\n- `Level roof = ground;` made no second level. Both names pointed at the same object, so its 10 spaces became 2.\n- `static int cars` was one number for all levels.\n\nWhen two objects seem to know about each other, look for these two causes first.',
    },
    {
      kind: 'match',
      id: 'whose-is-it',
      title: 'Whose Is It?',
      brief: 'You write the program for the bike shop. Decide where each thing belongs.',
      difficulty: 2,
      xp: 60,
      hints: ['Ask: can two bikes have different values for this?', 'A value that is only needed during one method call can live inside the method.'],
      targets: [
        { id: 'static', label: 'static', detail: 'One for the whole class' },
        { id: 'object', label: 'A field without static', detail: 'One for each bike' },
        { id: 'local', label: 'A variable inside a method', detail: 'Gone when the method ends' },
      ],
      cards: [
        { id: 'c1', label: 'The colour of a bike', targetId: 'object', wrongFeedback: 'One bike is red and another is blue, so each one needs its own.' },
        { id: 'c2', label: 'How many bikes the shop has made so far', targetId: 'static', wrongFeedback: 'This is one number about all bikes together.' },
        { id: 'c3', label: 'The counter of a loop', targetId: 'local', wrongFeedback: 'Nobody needs the counter after the loop.' },
        { id: 'c4', label: 'Whether a bike is rented right now', targetId: 'object', wrongFeedback: 'One bike can be rented while another one stands in the shop.' },
        { id: 'c5', label: 'The opening hour, the same for every bike', targetId: 'static', wrongFeedback: 'It is the same for all of them, so one copy is enough.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Plans and Objects',
      brief: 'Follow the objects in your head, and say what each program prints.',
      difficulty: 3,
      xp: 90,
      hints: ['Count how often `new` runs. That is how many objects there are.', 'A static field exists only once.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'concept', prompt: 'What is the difference between a class and an object?',
          options: [
            { id: 'a', text: 'They are two words for the same thing', feedback: 'A plan of a house is not a house.' },
            { id: 'b', text: 'An object is a class without methods', feedback: 'Objects can use the methods of their class.' },
            { id: 'c', text: 'The class is the plan, and an object is one thing made from it' },
          ],
          correct: ['c'], explanation: 'You write the class once. `new` makes as many objects from it as you want.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `class Cup {
    int ml;
}

Cup a = new Cup();
Cup b = a;
a.ml = 200;
b.ml = b.ml + 50;
System.out.println(a.ml);`,
          accept: ['250'], explanation: '`new` runs once, so there is one cup. Both variables point at it.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `class Shelf {
    int books;

    void add(int count) {
        books = books + count;
    }
}

Shelf top = new Shelf();
Shelf low = new Shelf();
top.add(3);
low.add(2);
top.add(4);
System.out.println(top.books + " " + low.books);`,
          accept: ['7 2'], explanation: 'There are two shelves. The top one gets 3 and 4, the low one gets 2.',
        },
        {
          id: 'q4', type: 'choice', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `class Door {
    static int all;
    int mine;

    void open() {
        all = all + 1;
        mine = mine + 1;
    }
}

Door front = new Door();
Door back = new Door();
front.open();
front.open();
back.open();
System.out.println(Door.all + " " + back.mine);`,
          options: [
            { id: 'a', text: '1 1', feedback: '`all` is static, so every call to open adds to the same number.' },
            { id: 'b', text: '3 1' },
            { id: 'c', text: '3 3', feedback: '`mine` is not static. The back door was opened only once.' },
          ],
          correct: ['b'], explanation: 'All three calls count in `all`. Only one of them was on the back door.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading', prompt: '`Bike` has a method `void ride(int distance)`. Why does this not build?', codeLanguage: 'java',
          code: `public static void main(String[] args) {
    Bike.ride(5);
}`,
          options: [
            { id: 'a', text: 'Java does not know which bike should ride' },
            { id: 'b', text: 'main cannot use other classes', feedback: 'It can. Classes in the same folder can use each other.' },
            { id: 'c', text: '5 must be in double quotes', feedback: 'The method wants an int, and 5 is one.' },
          ],
          correct: ['a'], explanation: 'ride is not static, so it needs an object before the dot, such as `first.ride(5)`.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'You make a new `Bike` and give it nothing. What is in its text field `colour`?',
          options: [
            { id: 'a', text: 'An empty text', feedback: 'An empty text is still a text. Here there is none at all.' },
            { id: 'b', text: 'Nothing, so the program does not build', feedback: 'It builds. Fields get a first value for free.' },
            { id: 'c', text: 'The number 0', feedback: 'Number fields start at 0. This is a text field.' },
            { id: 'd', text: 'null' },
          ],
          correct: ['d'], explanation: 'Text and other objects start as null, which means that there is no object.',
        },
      ],
    },
  ],
  masteryRequires: ['coffee-card', 'quiz'],
};

/* ================================================================== */
/* java.constructors                                                    */
/* ================================================================== */

const constructors: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Write a constructor that gives every field its first value.' },
    { id: 'o2', text: 'Explain why `new Account()` can stop working after you write your own constructor.' },
    { id: 'o3', text: 'Make fields private, and guard them with methods.' },
    { id: 'o4', text: 'Offer a second constructor that hands its work to the first one.' },
  ],
  newTerms: [
    { term: 'constructor', plain: 'The code that runs when you write new. It has the same name as the class.', concept: 'java-constructors' },
    { term: 'private', plain: 'Can only be used inside its own class. Other classes cannot reach it.', concept: 'java-private' },
    { term: 'getter', plain: 'A small method that gives back the value of a private field.', concept: 'java-private' },
    { term: 'setter', plain: 'A small method that puts a new value in a private field.', concept: 'java-private' },
    { term: 'default constructor', plain: 'The empty one that Java adds for free, as long as you write none yourself.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Opening an account at the bank',
      intro: 'You cannot walk out of a bank with an account that has no owner. First you fill in a form.',
      pairs: [
        { icon: '📝', everyday: 'The form you must fill in first', idea: 'The [[constructor]]: it asks for the values an object needs' },
        { icon: '🔒', everyday: 'The safe behind the counter', idea: 'A [[private]] field: nobody outside can touch it' },
        { icon: '👩', everyday: 'The person at the counter, who follows the rules', idea: 'A method that checks before it changes anything' },
        { icon: '📄', everyday: 'A printout of your balance', idea: 'A [[getter]]: it shows a value, but changes nothing' },
      ],
      limits: 'At a real bank, someone may bend the rules for you. A method follows its rules every time.',
    },
    {
      kind: 'text',
      heading: 'The problem with open fields',
      body: 'In the last lesson, you made an object first and filled in its fields after that. Two things can go wrong:\n\n- You forget a field, and it stays null or 0.\n- Any other part of the program can write `account.balance = -500`.\n\nA constructor solves the first problem. Private fields solve the second one.',
    },
    {
      kind: 'code',
      heading: 'The long way: make it, then fill it',
      language: 'java',
      code: `class Account {
    String owner;
    int balance;
}

Account account = new Account();
account.owner = "Mia";      // easy to forget
account.balance = 50;
System.out.println(account.owner + " has " + account.balance);`,
      caption: 'Three lines for each account. Leave one out, and Java says nothing.',
    },
    {
      kind: 'code',
      heading: 'A constructor',
      language: 'java',
      code: `class Account {
    String owner;
    int balance;

    Account(String owner, int balance) {   // same name as the class
        this.owner = owner;                // field = value that came in
        this.balance = balance;
    }
}

Account account = new Account("Mia", 50);  // both values are needed
System.out.println(account.owner + " has " + account.balance);`,
      caption: 'A constructor looks like a method, but it has no return type. Not even void. Now one line makes a complete account.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'owner = owner does nothing',
      body: 'Inside the constructor, `owner` means the value that came in. So `owner = owner` puts that value into itself, and the field stays null.\n\nJava does not complain, because the line is allowed. Write `this.owner = owner`. The part with `this` is always the field.',
    },
    {
      kind: 'text',
      heading: 'Where did new Account() go?',
      body: 'Until now you wrote `new Bike()` without any constructor. That worked because Java added an empty one for you. It is called the [[default constructor]].\n\nJava adds it only when you write none yourself. After you write `Account(String owner, int balance)`, the empty one is gone.\n\nThat is useful. Nobody can make an account without an owner any more.',
    },
    {
      kind: 'code',
      heading: 'This does not build',
      language: 'java',
      code: `class Account {
    String owner;

    Account(String owner) {
        this.owner = owner;
    }
}

Account account = new Account();`,
      caption: 'This does not build: the constructor wants an owner. If you also want the empty form, write that constructor yourself.',
    },
    {
      kind: 'code',
      heading: 'A getter and a setter',
      language: 'java',
      code: `class Player {
    private int level = 1;           // a field can have a start value

    int getLevel() {                 // the getter: others may look
        return level;
    }

    void setLevel(int level) {       // the setter: others may change it
        if (level > 0) {             // but only to a value that makes sense
            this.level = level;
        }
    }
}

Player player = new Player();
player.setLevel(5);
player.setLevel(-3);                 // ignored
System.out.println(player.getLevel());   // 5`,
      caption: 'The word private closes the field. The two methods are the only way to it. Their names start with get and set by habit.',
    },
    {
      kind: 'code',
      heading: 'Private fields, guarded by methods',
      language: 'java',
      code: `class Account {
    private int balance;             // only this class can use it

    Account(int start) {
        if (start > 0) {
            balance = start;         // otherwise it stays 0
        }
    }

    boolean withdraw(int amount) {
        if (amount <= 0 || amount > balance) {
            return false;            // refused, nothing changes
        }
        balance = balance - amount;
        return true;
    }

    int getBalance() {               // others may look
        return balance;
    }
}`,
      caption: 'The balance can never go below zero. Every way to change it goes through this class.',
    },
    {
      kind: 'trace',
      heading: 'An account that says no',
      intro: 'Watch the second withdrawal. The method checks first, and refuses.',
      language: 'java',
      code: `class Account {
    private int balance;

    Account(int start) {
        balance = start;
    }

    boolean withdraw(int amount) {
        if (amount <= 0 || amount > balance) {
            return false;
        }
        balance = balance - amount;
        return true;
    }

    int getBalance() {
        return balance;
    }
}

public class Main {
    public static void main(String[] args) {
        Account account = new Account(50);
        System.out.println(account.withdraw(30));
        System.out.println(account.withdraw(30));
        System.out.println(account.getBalance());
    }
}`,
      steps: [
        { line: 23, say: '`new` makes an object with a balance of 0. Then it runs the constructor with 50.' },
        { line: 5, say: 'The constructor puts the start value in the field.', vars: { start: '50', balance: '50' } },
        { line: 24, say: 'The object is ready. Ask for 30.', vars: { account: 'Account: balance 50' } },
        { line: 9, say: '30 is more than 0, and not more than 50. The rule is kept.', vars: { amount: '30', balance: '50' } },
        { line: 12, say: 'So the money leaves the account.', vars: { amount: '30', balance: '20' } },
        { line: 24, say: 'The method gave back true.', vars: { account: 'Account: balance 20' }, out: 'true' },
        { line: 9, say: 'The next line asks for 30 again. But 30 is more than 20.', vars: { amount: '30', balance: '20' } },
        { line: 10, say: 'The method stops here. The balance is not touched.', vars: { amount: '30', balance: '20' } },
        { line: 25, say: 'The answer is false.', vars: { account: 'Account: balance 20' }, out: 'false' },
        { line: 26, say: 'The getter shows what is left.', vars: { account: 'Account: balance 20' }, out: '20' },
      ],
    },
    {
      kind: 'text',
      heading: 'What private stops',
      body: 'If another class writes `account.balance = -500`, the program does not build. The compiler answers "balance has private access in Account".\n\nThis also helps you later. Is a balance ever wrong? Then the mistake is inside this one class, because no other code can change it.\n\nIt is a good habit: make every field [[private]], and open up only what others need.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Not every field needs a getter',
      body: 'Some editors can write a [[getter]] and a [[setter]] for each field with one click. Be careful with that.\n\nA setter without a rule is almost the same as an open field. Ask what others really want to do. "Withdraw 30" is better than "set the balance to 20".\n\nAdd a getter only when somebody needs to read the value.',
    },
    {
      kind: 'code',
      heading: 'A second constructor',
      language: 'java',
      code: `class Account {
    private final String owner;      // set once, never changed
    private int balance;

    Account(String owner, int balance) {
        this.owner = owner;
        this.balance = balance;
    }

    Account(String owner) {
        this(owner, 0);              // hand over to the one above
    }

    String describe() {
        return owner + " has " + balance;
    }
}

System.out.println(new Account("Mia", 50).describe());
System.out.println(new Account("Ben").describe());     // Ben has 0`,
      caption: 'Java picks the constructor that fits your values. `this(...)` calls another constructor of the same class.',
    },
    {
      kind: 'text',
      heading: 'Why hand over with this(...)?',
      body: 'You could copy the two lines into the second constructor. But then every rule exists twice, and one day you change only one of them.\n\nWith `this(owner, 0)`, the rules stay in one place.\n\nThe word `final` helps too. A final field must get its value while the object is being made. If a constructor forgets it, the program does not build.',
    },
    {
      kind: 'summary',
      points: [
        'A constructor has the name of the class and no return type. It runs when you write new.',
        'Write this.name = name to fill a field from a value with the same name.',
        'The free empty constructor is gone when you write your own.',
        'Private fields can only be changed by their own class, so its methods can guard the rules.',
        'One constructor can hand its work to another with this(...).',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `void Account(String owner)`.', why: 'With a return type it is an ordinary method that happens to have the same name. `new` never runs it.', fix: 'Take `void` away.' },
    { mistake: 'Writing `name = name` in a constructor.', why: 'Both names mean the value that came in, so the field stays empty.', fix: 'Write `this.name = name`.' },
    { mistake: 'Adding a setter for every private field.', why: 'Then everybody can put in any value again, and the rules are gone.', fix: 'Offer actions with a rule inside, such as `withdraw`.' },
  ],
  realWorld: [
    'In a ticket shop, the class for a seat makes sure that nobody can book the same seat twice.',
    'Many teams check in every review that fields are private.',
    'Java\'s own `String` keeps its letters in a private field. That is one reason why no code can change a text after it is made.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'first-constructor',
      title: 'Warm-Up: The Library Book',
      brief: 'Give a book a constructor, so that nobody can make one without a title. Then close its field and add a getter.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Write `private` in front of `String title;`.',
        'The field is on the left, with `this`: `this.title = title;`.',
        'The getter gives back the field: `return title;`.',
        'In Main.java, put the title in the brackets: `new Book("Moon Trip")`.',
      ],
      starter: [
        {
          name: 'Book.java',
          source: `class Book {
    // 1. Make this field private.
    String title;

    // 2. Store the title that comes in: put it in the field.
    Book(String title) {
    }

    // 3. Give back the title.
    String getTitle() {
        return "";
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // 4. Give this book the title Moon Trip.
        Book book = new Book("?");
        System.out.println("On the desk: " + book.getTitle());
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Book.java',
          source: `class Book {
    // 1. Make this field private.
    private String title;

    // 2. Store the title that comes in: put it in the field.
    Book(String title) {
        this.title = title;
    }

    // 3. Give back the title.
    String getTitle() {
        return title;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // 4. Give this book the title Moon Trip.
        Book book = new Book("Moon Trip");
        System.out.println("On the desk: " + book.getTitle());
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'A book keeps the title that it is made with, and getTitle gives it back', assert: 'Check.same("Rain", new Book("Rain").getTitle())' },
        { id: 't2', description: 'The field title is private', assert: found('java.lang.reflect.Modifier.isPrivate(Book.class.getDeclaredField("title").getModifiers())', 'a private field called title', 'title is open to every class') },
        { id: 't3', description: 'The program prints On the desk: Moon Trip', assert: 'Check.same("On the desk: Moon Trip", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'bus-card',
      title: 'The Bus Card',
      brief: 'Travellers put money on a card and pay for each ride with it. Finish the class, so that the card can never go below zero. The money is counted in cents.',
      difficulty: 3,
      xp: 120,
      hints: [
        'In the constructor, fill the first field with `this.owner = owner;`. Then use an `if` for the money.',
        'In `pay`, deal with the refused cases first and give back false. After that, take the money off.',
        'The second constructor needs only one line: `this(owner, 0);`.',
      ],
      starter: [
        {
          name: 'BusCard.java',
          source: `class BusCard {
    // 1. Make both fields private.
    String owner;
    int cents;

    // 2. Fill both fields. If cents is below 0, the card starts with 0.
    BusCard(String owner, int cents) {
    }

    // 3. Add money. Ignore an amount of 0 or less.
    void topUp(int amount) {
    }

    // 4. Pay for a ride: take the fare off and give back true.
    //    If there is too little money, or the fare is 0 or less,
    //    change nothing and give back false.
    boolean pay(int fare) {
        return false;
    }

    // 5. Give back how many cents are on the card.
    int getCents() {
        return 0;
    }

    String describe() {
        return owner + " has " + cents + " cents";
    }

    // 6. Add a second constructor that takes only the owner.
    //    Such a card starts with 0 cents.
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        BusCard card = new BusCard("Mia", 500);
        System.out.println(card.pay(220));
        System.out.println(card.pay(290));
        card.topUp(100);
        System.out.println(card.describe());
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'BusCard.java',
          source: `class BusCard {
    // 1. Make both fields private.
    private String owner;
    private int cents;

    // 2. Fill both fields. If cents is below 0, the card starts with 0.
    BusCard(String owner, int cents) {
        this.owner = owner;
        if (cents > 0) {
            this.cents = cents;
        }
    }

    // 3. Add money. Ignore an amount of 0 or less.
    void topUp(int amount) {
        if (amount > 0) {
            cents = cents + amount;
        }
    }

    // 4. Pay for a ride: take the fare off and give back true.
    //    If there is too little money, or the fare is 0 or less,
    //    change nothing and give back false.
    boolean pay(int fare) {
        if (fare <= 0 || fare > cents) {
            return false;
        }
        cents = cents - fare;
        return true;
    }

    // 5. Give back how many cents are on the card.
    int getCents() {
        return cents;
    }

    String describe() {
        return owner + " has " + cents + " cents";
    }

    // 6. Add a second constructor that takes only the owner.
    //    Such a card starts with 0 cents.
    BusCard(String owner) {
        this(owner, 0);
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        BusCard card = new BusCard("Mia", 500);
        System.out.println(card.pay(220));
        System.out.println(card.pay(290));
        card.topUp(100);
        System.out.println(card.describe());
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'Both fields, owner and cents, are private', assert: '{ String open = ""; for (String name : new String[] { "owner", "cents" }) if (!java.lang.reflect.Modifier.isPrivate(BusCard.class.getDeclaredField(name).getModifiers())) open += name + " is not private. "; return Check.same("two private fields", open.isEmpty() ? "two private fields" : open.strip()); }' },
        { id: 't2', description: 'The constructor fills both fields', assert: 'Check.same("Zoe has 340 cents", new BusCard("Zoe", 340).describe())' },
        { id: 't3', description: 'A card with a start value of -50 has 0 cents', assert: 'Check.same("Zoe has 0 cents", new BusCard("Zoe", -50).describe())' },
        { id: 't4', description: 'topUp adds money, and ignores -100', assert: '{ BusCard c = new BusCard("Zoe", 100); c.topUp(250); c.topUp(-100); return Check.same("Zoe has 350 cents", c.describe()); }' },
        { id: 't5', description: 'pay takes the fare off and gives back true, also when it uses up the last cent', assert: '{ BusCard c = new BusCard("Zoe", 300); boolean first = c.pay(120); boolean second = c.pay(180); return Check.same("true, true, Zoe has 0 cents", first + ", " + second + ", " + c.describe()); }' },
        { id: 't6', description: 'pay gives back false and changes nothing when the money is too little or the fare is below 0', assert: '{ BusCard c = new BusCard("Zoe", 100); boolean first = c.pay(101); boolean second = c.pay(-5); return Check.same("false, false, Zoe has 100 cents", first + ", " + second + ", " + c.describe()); }' },
        { id: 't7', description: 'getCents gives back the money on the card', assert: 'Check.same(75, new BusCard("Zoe", 75).getCents())' },
        { id: 't8', description: 'new BusCard("Tom") works, and that card has 0 cents', assert: 'Check.same("Tom has 0 cents", new BusCard("Tom").describe())' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'hotel-room',
      title: 'Bug Hunt: The Overfull Room',
      brief: 'Room 12 has two beds. A family of three asks for it, and should be refused. But the program prints "Room 0: 3 guests". Find the two mistakes in Room.java.',
      difficulty: 3,
      xp: 120,
      hints: [
        'The room number is 0, the first value of every number field. So who should have filled it?',
        'Read the `if` in `checkIn` with numbers: the room has 2 beds and 0 guests, and 3 people arrive.',
        'The check must count the people who want to come in too.',
      ],
      starter: [
        {
          name: 'Room.java',
          source: `class Room {
    private int number;
    private int beds;
    private int guests;

    Room(int number, int beds) {
        number = number;
        this.beds = beds;
    }

    // All of these people get in, or none of them.
    boolean checkIn(int people) {
        if (guests > beds) {
            return false;
        }
        guests = guests + people;
        return true;
    }

    String describe() {
        return "Room " + number + ": " + guests + " guests";
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Room room = new Room(12, 2);
        room.checkIn(3);
        System.out.println(room.describe());
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Room.java',
          source: `class Room {
    private int number;
    private int beds;
    private int guests;

    Room(int number, int beds) {
        this.number = number;
        this.beds = beds;
    }

    // All of these people get in, or none of them.
    boolean checkIn(int people) {
        if (guests + people > beds) {
            return false;
        }
        guests = guests + people;
        return true;
    }

    String describe() {
        return "Room " + number + ": " + guests + " guests";
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Room room = new Room(12, 2);
        room.checkIn(3);
        System.out.println(room.describe());
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'The program prints Room 12: 0 guests', assert: 'Check.same("Room 12: 0 guests", Check.run("Main"))' },
        { id: 't2', description: 'A room remembers its own number', assert: 'Check.same("Room 31: 0 guests", new Room(31, 4).describe())' },
        { id: 't3', description: 'Exactly enough beds is fine: 4 people get into a room with 4 beds', assert: '{ Room r = new Room(7, 4); boolean ok = r.checkIn(4); return Check.same("true, Room 7: 4 guests", ok + ", " + r.describe()); }' },
        { id: 't4', description: 'Guests who are already there count too: 2 and then 2 more do not fit into 3 beds', assert: '{ Room r = new Room(8, 3); boolean first = r.checkIn(2); boolean second = r.checkIn(2); return Check.same("true, false, Room 8: 2 guests", first + ", " + second + ", " + r.describe()); }' },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'There were two mistakes:\n\n- `number = number` put the value into itself. The field kept its first value, 0.\n- The check looked at the guests who were already there. It forgot the people who wanted to come in.\n\nA guard must ask how things would be after the change, not how they are now.',
    },
    {
      kind: 'order',
      id: 'what-new-does',
      title: 'What Happens at new?',
      brief: 'The program runs `Account account = new Account("Mia", 50);` and then takes out 20. Put the steps in order.',
      difficulty: 2,
      xp: 60,
      hints: ['The fields exist before the constructor fills them.', 'The variable gets the object last, when it is ready.'],
      items: [
        { id: 'make', label: 'Java makes an object with the fields null and 0' },
        { id: 'run', label: 'The constructor starts, with "Mia" and 50' },
        { id: 'fill', label: 'It puts both values in the fields' },
        { id: 'point', label: 'The variable account points at the finished object' },
        { id: 'use', label: 'The program calls withdraw(20) on it' },
      ],
      orderingRules: [
        { before: 'make', after: 'run', reason: 'The constructor fills an object, so the object must exist first.' },
        { before: 'run', after: 'fill', reason: 'Filling the fields is the work of the constructor.' },
        { before: 'fill', after: 'point', reason: 'The object is handed over only after the constructor is done.' },
        { before: 'point', after: 'use', reason: 'The program needs the variable to reach the object.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'A Good Start in Life',
      brief: 'Check how objects are made and how they keep their rules.',
      difficulty: 3,
      xp: 90,
      hints: ['`this.name` is the field. `name` alone is the nearest thing with that name.', 'Look at which constructor fits the values.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `class Pet {
    String name;

    Pet(String name) {
        name = name;
    }
}

Pet pet = new Pet("Coco");
System.out.println(pet.name);`,
          accept: ['null'], explanation: 'The value goes into itself. The field was never filled, so it is still null.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading', prompt: 'Why does the last line not build?', codeLanguage: 'java',
          code: `class Ticket {
    private int row;

    Ticket(int row) {
        this.row = row;
    }
}

Ticket ticket = new Ticket();`,
          options: [
            { id: 'a', text: 'row is private, so nobody can make a ticket', feedback: 'Private hides the field. You can still make objects.' },
            { id: 'b', text: 'The class has its own constructor, so the free empty one is gone' },
            { id: 'c', text: 'The constructor needs the word void', feedback: 'With void it would be an ordinary method.' },
          ],
          correct: ['b'], explanation: 'The only constructor wants a row. `new Ticket(5)` works.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `class Pizza {
    int slices;

    Pizza(int slices) {
        this.slices = slices;
    }

    Pizza() {
        this(8);
    }
}

Pizza big = new Pizza();
Pizza small = new Pizza(6);
System.out.println(big.slices + small.slices);`,
          accept: ['14'], explanation: 'The empty constructor hands over 8. Then 8 + 6 is a sum of two numbers: 14.',
        },
        {
          id: 'q4', type: 'choice', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `class Tank {
    private int litres = 40;

    void use(int amount) {
        if (amount <= litres) {
            litres = litres - amount;
        }
    }

    int getLitres() {
        return litres;
    }
}

Tank tank = new Tank();
tank.use(25);
tank.use(20);
tank.use(10);
System.out.println(tank.getLitres());`,
          options: [
            { id: 'a', text: '-15', feedback: 'The method refuses to use more than there is.' },
            { id: 'b', text: '15', feedback: 'The call with 20 is refused, but the one with 10 still fits.' },
            { id: 'c', text: '5' },
            { id: 'd', text: '0', feedback: 'A refused call changes nothing. It does not empty the tank.' },
          ],
          correct: ['c'], explanation: '40 - 25 is 15. Then 20 is too much, so nothing changes. 15 - 10 is 5.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: 'Why do you make the balance of an account private?',
          options: [
            { id: 'a', text: 'So that only the class itself can change it, and its methods can keep the rules' },
            { id: 'b', text: 'So that nobody can ever see it', feedback: 'A getter can still show the value.' },
            { id: 'c', text: 'So that the program runs faster', feedback: 'It is about keeping the rules, not about speed.' },
          ],
          correct: ['a'], explanation: 'With one guarded way in, no other code can put a wrong value there.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'A class `Safe` has a private field `code`. Other classes only need to try a code. What do you give them?',
          options: [
            { id: 'a', text: 'A getter for the code', feedback: 'Then every class can read the secret.' },
            { id: 'b', text: 'A setter for the code', feedback: 'Then every class can replace the secret.' },
            { id: 'c', text: 'A getter and a setter, because every field needs both', feedback: 'No field needs both by rule. Offer only what others need.' },
            { id: 'd', text: 'A method `boolean open(int attempt)`' },
          ],
          correct: ['d'], explanation: 'The class compares the codes itself, and only gives back true or false.',
        },
      ],
    },
  ],
  masteryRequires: ['bus-card', 'quiz'],
};

/* ================================================================== */
/* java.interfaces                                                      */
/* ================================================================== */

const interfaces: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Write an interface that lists what something can do.' },
    { id: 'o2', text: 'Write classes that implement it, with @Override above each method.' },
    { id: 'o3', text: 'Write one method that works with many different classes.' },
    { id: 'o4', text: 'Explain why an interface makes it easy to swap one part for another.' },
  ],
  newTerms: [
    { term: 'interface', plain: 'A list of methods without the code inside. A class that signs up for it must have all of them.', concept: 'java-interfaces' },
    { term: 'implements', plain: 'The word a class uses to sign up for an interface.' },
    { term: '@Override', plain: 'A note above a method. It asks Java to check that this method really fits one that was agreed before.' },
    { term: 'default method', plain: 'A method in an interface that already has code. A class can use it as it is, or write its own.' },
    { term: 'polymorphism', plain: 'A long word for a simple idea: the same call runs different code, depending on the object.', concept: 'java-interfaces' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The socket in the wall',
      intro: 'A socket does not know what you will plug in. It only expects a plug of the right shape.',
      pairs: [
        { icon: '🔌', everyday: 'The agreed shape of a plug', idea: 'The [[interface]]: what every class must offer' },
        { icon: '💡', everyday: 'A lamp with such a plug', idea: 'A class that [[implements]] the interface' },
        { icon: '📻', everyday: 'A radio with the same plug', idea: 'Another class that implements it, in its own way' },
        { icon: '🏠', everyday: 'The socket: it takes both', idea: 'A method that works with every such class' },
      ],
      limits: 'You find out that a plug does not fit when you try it. Java finds out before the program starts.',
    },
    {
      kind: 'text',
      heading: 'The problem',
      body: 'A cinema has several discounts. Students pay half. Members pay 2 euros less. More kinds will follow next year.\n\nThe till is the desk where you pay. It should not care which one it gets. It only wants to ask: "What is the price now?"\n\nSo you write down the question once, as an [[interface]]. Each kind of discount becomes a class with its own answer.',
    },
    {
      kind: 'code',
      heading: 'The agreement and one class',
      language: 'java',
      code: `interface Discount {
    int apply(int cents);          // no code, only what it looks like
}

class StudentDiscount implements Discount {
    @Override
    public int apply(int cents) {
        return cents / 2;
    }
}`,
      caption: 'The interface says what: a discount takes cents and gives back cents. The class says how: here, by dividing by 2.',
    },
    {
      kind: 'code',
      heading: 'A second class with its own answer',
      language: 'java',
      code: `interface Discount {
    int apply(int cents);          // no code, only what it looks like
}

class StudentDiscount implements Discount {
    @Override
    public int apply(int cents) {
        return cents / 2;
    }
}

class MemberDiscount implements Discount {
    @Override
    public int apply(int cents) {
        return cents - 200;
    }
}`,
      caption: 'Both classes signed up for the same list, so both have a method apply. Only the code inside is different.',
    },
    {
      kind: 'steps',
      heading: 'What each part is for',
      steps: [
        { title: '`interface Discount {`', detail: 'Starts the list of methods. It is a type, so you can use its name for variables.' },
        { title: '`int apply(int cents);`', detail: 'Ends with a semicolon instead of braces. The code comes later, in the classes.' },
        { title: '`implements Discount`', detail: 'The class signs up. If one method is missing, the program does not build.' },
        { title: '`@Override`', detail: 'Java checks that this method is really on the list. A spelling mistake is found at once.' },
        { title: '`public`', detail: 'Everything on the list is open to all. So the method in the class must be public too.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Do not forget public',
      body: 'Without `public`, you get a strange message: "attempting to assign weaker access privileges; was public".\n\nIt means that the interface offers the method to everyone, but your class hides it a little. Put `public` in front of the method.',
    },
    {
      kind: 'code',
      heading: 'A variable of the interface type',
      language: 'java',
      code: `interface Discount {
    int apply(int cents);
}

class StudentDiscount implements Discount {
    @Override
    public int apply(int cents) {
        return cents / 2;
    }
}

Discount today = new StudentDiscount();   // any Discount fits in here
System.out.println(today.apply(900));     // 450`,
      caption: 'The variable can hold an object of every class that implements Discount.',
    },
    {
      kind: 'text',
      heading: 'What you can and cannot do with it',
      body: 'Through a `Discount` variable, you can call only what the interface lists. That is all Java can be sure of.\n\n`new Discount()` does not build. The interface has no code for `apply`, so there is nothing to make. You always make an object of a class.\n\nOne class can sign up for several interfaces. Write them with a comma: `implements Discount, Printable`.',
    },
    {
      kind: 'trace',
      heading: 'One call, different answers',
      intro: 'The loop does not know which discount it has. Watch which code runs each time.',
      language: 'java',
      code: `interface Discount {
    int apply(int cents);
}

class StudentDiscount implements Discount {
    @Override
    public int apply(int cents) {
        return cents / 2;
    }
}

class MemberDiscount implements Discount {
    @Override
    public int apply(int cents) {
        return cents - 200;
    }
}

public class Main {
    public static void main(String[] args) {
        Discount[] all = { new StudentDiscount(), new MemberDiscount() };
        for (Discount discount : all) {
            System.out.println(discount.apply(900));
        }
    }
}`,
      steps: [
        { line: 21, say: 'An array of the type Discount can hold objects of both classes.', vars: { all: 'StudentDiscount, MemberDiscount' } },
        { line: 22, say: 'The loop takes the first one.', vars: { discount: 'StudentDiscount' } },
        { line: 23, say: 'Call `apply`. Java looks at the object itself to find the right code.', vars: { discount: 'StudentDiscount' } },
        { line: 8, say: 'It is a student discount, so this line runs: half of 900.', vars: { cents: '900' }, out: '450' },
        { line: 22, say: 'The loop takes the second one.', vars: { discount: 'MemberDiscount' } },
        { line: 23, say: 'The same line again, and the same call.', vars: { discount: 'MemberDiscount' } },
        { line: 15, say: 'Now the object is a member discount, so other code runs: 900 - 200.', vars: { cents: '900' }, out: '700' },
      ],
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'The long word for this',
      body: 'One call that runs different code for different objects is called [[polymorphism]]. You will hear it in job interviews.\n\nWithout it, you would need a long `if` with one branch for each kind of discount. And you would have to change that `if` for every new kind.',
    },
    {
      kind: 'code',
      heading: 'Parts that you can swap',
      language: 'java',
      code: `interface Discount {
    int apply(int cents);
}

class NoDiscount implements Discount {
    @Override
    public int apply(int cents) {
        return cents;
    }
}

class Till {
    private final Discount discount;

    Till(Discount discount) {          // give me any discount
        this.discount = discount;
    }

    int price(int cents) {
        return discount.apply(cents);
    }
}

Till till = new Till(new NoDiscount());
System.out.println(till.price(900));   // 900`,
      caption: 'Till knows only the interface. For another discount, you change what goes into new Till(...), not the class itself.',
    },
    {
      kind: 'pipeline',
      heading: 'A new kind arrives',
      intro: 'Next year the cinema wants a birthday discount. Step through what changes.',
      stages: [
        { name: 'Today', detail: 'The till knows only the word Discount. Two classes implement it.', view: 'Till --> Discount\n           ^  ^\n     Student  Member' },
        { name: 'Write one new class', detail: 'BirthdayDiscount implements Discount. It gets a file of its own.', view: 'Till --> Discount\n           ^  ^  ^\n     Student  Member  Birthday' },
        { name: 'The till stays as it is', detail: 'Not one line of it changes, so nothing that worked can break there.', view: 'Till.java   not changed' },
        { name: 'Hand in the new part', detail: 'Only the place that makes the till chooses another class.', view: 'new Till(new BirthdayDiscount())' },
      ],
    },
    {
      kind: 'code',
      heading: 'Methods that already have code',
      language: 'java',
      code: `interface Discount {
    int apply(int cents);

    default String label() {           // classes get this for free
        return "1000 becomes " + apply(1000);
    }
}

class StudentDiscount implements Discount {
    @Override
    public int apply(int cents) {
        return cents / 2;
    }
}

System.out.println(new StudentDiscount().label());   // 1000 becomes 500`,
      caption: 'A default method is a ready answer. It can call the other methods on the list, such as apply. A class that wants another answer writes its own label method.',
    },
    {
      kind: 'summary',
      points: [
        'An interface lists methods. A class that implements it must write every one that has no code yet.',
        'Write @Override above each of these methods, and make them public.',
        'A variable of the interface type can hold an object of every class that implements it.',
        'The object decides which code runs, not the variable.',
        'Code that knows only the interface does not change when you swap the part behind it.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Leaving out `@Override`.', why: 'A small spelling mistake then makes a new method. A default method may quietly run instead.', fix: 'Write `@Override` each time, so that the compiler checks the name for you.' },
    { mistake: 'Trying `new Discount()` with an interface.', why: 'An interface has no code of its own for its methods.', fix: 'Make an object of a class that implements it.' },
    { mistake: 'Making an interface for every single class.', why: 'It adds a file and helps nobody when there is only one way to do something.', fix: 'Start with a class. Add an interface when a second kind appears, or when you want to swap the part.' },
  ],
  realWorld: [
    'A web shop has one interface for paying. Card, bank transfer and gift card are three classes behind it.',
    'Teams often swap a real part for a pretend one while testing, such as an email sender that only writes down what it would send.',
    'Java\'s own building blocks work like this too. You choose the class, and the rest of your code knows only the interface.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'first-interface',
      title: 'Warm-Up: Two Greeters',
      brief: 'The interface Greeter and one class are ready. Write the second class, then use it in main.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Look at PoliteGreeter.java. Your class needs the same lines, with another name and another text.',
        'The first line is `class ShortGreeter implements Greeter {`.',
        'The method is the same as in the interface, with `public` in front: `public String greet(String name)`.',
        'The text is `"Hi " + name`. In Main.java, add `, new ShortGreeter()` inside the braces.',
      ],
      starter: [
        {
          name: 'ShortGreeter.java',
          source: `// 1. Let this class implement Greeter.
class ShortGreeter {

    // 2. Write the method greet, with @Override above it.
    //    For Mia, it gives back: Hi Mia
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // 3. Add a new ShortGreeter at the end of the array.
        Greeter[] greeters = { new PoliteGreeter() };

        for (Greeter greeter : greeters) {
            System.out.println(greeter.greet("Mia"));
        }
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'ShortGreeter.java',
          source: `// 1. Let this class implement Greeter.
class ShortGreeter implements Greeter {

    // 2. Write the method greet, with @Override above it.
    //    For Mia, it gives back: Hi Mia
    @Override
    public String greet(String name) {
        return "Hi " + name;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // 3. Add a new ShortGreeter at the end of the array.
        Greeter[] greeters = { new PoliteGreeter(), new ShortGreeter() };

        for (Greeter greeter : greeters) {
            System.out.println(greeter.greet("Mia"));
        }
    }
}
`,
        },
      ],
      support: [
        {
          name: 'Greeter.java',
          source: `interface Greeter {
    String greet(String name);
}
`,
        },
        {
          name: 'PoliteGreeter.java',
          source: `class PoliteGreeter implements Greeter {
    @Override
    public String greet(String name) {
        return "Good morning, " + name;
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'ShortGreeter implements Greeter', assert: found('Greeter.class.isAssignableFrom(ShortGreeter.class)', 'a ShortGreeter that implements Greeter', 'a class that has not signed up for Greeter') },
        { id: 't2', description: 'For Ben, greet gives back Hi Ben', assert: 'Check.same("Hi Ben", new ShortGreeter().greet("Ben"))' },
        { id: 't3', description: '@Override stands above the method', assert: codeHas('ShortGreeter.java', ['@Override'], '@Override in ShortGreeter.java', 'no @Override in ShortGreeter.java') },
        { id: 't4', description: 'The program prints both greetings', assert: 'Check.same("Good morning, Mia\\nHi Mia", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'playlist',
      title: 'The Mixed Playlist',
      brief: 'A music app plays songs and podcasts one after the other. Both must fit in the same playlist. Finish the interface and the podcast, then add up the time.',
      difficulty: 3,
      xp: 130,
      hints: [
        'In a default method you can call the others: `title() + " (" + seconds() + " seconds)"`.',
        'Look at Song.java. Podcast needs `implements Playable`, `@Override` and `public` in the same places.',
        'A podcast stores minutes, so `seconds()` gives back `minutes * 60`.',
        'For the total, start at 0 and go through the array. Add `item.seconds()` each time.',
      ],
      starter: [
        {
          name: 'Playable.java',
          source: `interface Playable {
    String title();

    int seconds();

    // 1. Give back a text like this: Rain (200 seconds)
    default String label() {
        return "";
    }
}
`,
        },
        {
          name: 'Podcast.java',
          source: `// 2. Let this class implement Playable.
class Podcast {
    private final String title;
    private final int minutes;

    Podcast(String title, int minutes) {
        this.title = title;
        this.minutes = minutes;
    }

    // 3. Write the methods title() and seconds().
    //    One minute has 60 seconds.
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    // 4. Add up the seconds of all items.
    static int totalSeconds(Playable[] items) {
        return 0;
    }

    public static void main(String[] args) {
        // 5. Add a podcast to the list: Space News, 3 minutes.
        Playable[] items = { new Song("Rain", 200), new Song("Sun", 100) };

        for (Playable item : items) {
            System.out.println(item.label());
        }
        System.out.println("Total: " + totalSeconds(items));
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Playable.java',
          source: `interface Playable {
    String title();

    int seconds();

    // 1. Give back a text like this: Rain (200 seconds)
    default String label() {
        return title() + " (" + seconds() + " seconds)";
    }
}
`,
        },
        {
          name: 'Podcast.java',
          source: `// 2. Let this class implement Playable.
class Podcast implements Playable {
    private final String title;
    private final int minutes;

    Podcast(String title, int minutes) {
        this.title = title;
        this.minutes = minutes;
    }

    // 3. Write the methods title() and seconds().
    //    One minute has 60 seconds.
    @Override
    public String title() {
        return title;
    }

    @Override
    public int seconds() {
        return minutes * 60;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    // 4. Add up the seconds of all items.
    static int totalSeconds(Playable[] items) {
        int total = 0;
        for (Playable item : items) {
            total = total + item.seconds();
        }
        return total;
    }

    public static void main(String[] args) {
        // 5. Add a podcast to the list: Space News, 3 minutes.
        Playable[] items = { new Song("Rain", 200), new Song("Sun", 100), new Podcast("Space News", 3) };

        for (Playable item : items) {
            System.out.println(item.label());
        }
        System.out.println("Total: " + totalSeconds(items));
    }
}
`,
        },
      ],
      support: [
        {
          name: 'Song.java',
          source: `class Song implements Playable {
    private final String title;
    private final int seconds;

    Song(String title, int seconds) {
        this.title = title;
        this.seconds = seconds;
    }

    @Override
    public String title() {
        return title;
    }

    @Override
    public int seconds() {
        return seconds;
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'label gives back the title and the time, such as Snow (45 seconds)', assert: 'Check.same("Snow (45 seconds)", new Song("Snow", 45).label())' },
        { id: 't2', description: 'A Podcast is Playable, and knows its title', assert: '{ Playable p = new Podcast("Cooking", 20); return Check.same("Cooking", p.title()); }' },
        { id: 't3', description: 'A podcast of 20 minutes lasts 1200 seconds', assert: '{ Playable p = new Podcast("Cooking", 20); return Check.same(1200, p.seconds()); }' },
        { id: 't4', description: 'totalSeconds adds up songs and podcasts, and an empty list gives 0', assert: '{ Playable[] mixed = { new Song("A", 30), (Playable) (Object) new Podcast("B", 2), new Song("C", 5) }; return Check.same("155 and 0", Main.totalSeconds(mixed) + " and " + Main.totalSeconds(new Playable[0])); }' },
        { id: 't5', description: 'totalSeconds also works with a class that you have never seen', assert: '{ class Jingle implements Playable { public String title() { return "Jingle"; } public int seconds() { return 7; } } return Check.same(14, Main.totalSeconds(new Playable[] { new Jingle(), new Jingle() })); }' },
        { id: 't6', description: 'The program prints three labels, the podcast last, and then Total: 480', assert: 'Check.same("Rain (200 seconds)\\nSun (100 seconds)\\nSpace News (180 seconds)\\nTotal: 480", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'smart-home',
      title: 'Bug Hunt: The Power Meter',
      brief: 'An app adds up how much power the things in a house use. A heater uses 1500 watts and a lamp uses 9. The app says that both use 0. Find out why the compiler said nothing, and fix it.',
      difficulty: 3,
      xp: 130,
      hints: [
        'Where does the 0 come from? Look at the method in Device.java that already has code.',
        'Write `@Override` above the method in Heater.java that gives back 1500. Then press Run, and read the message.',
        'Capital letters count too, so check the name in Lamp.java letter by letter.',
      ],
      starter: [
        {
          name: 'Heater.java',
          source: `class Heater implements Device {
    @Override
    public String name() {
        return "Heater";
    }

    public int watt() {
        return 1500;
    }
}
`,
        },
        {
          name: 'Lamp.java',
          source: `class Lamp implements Device {
    @Override
    public String name() {
        return "Lamp";
    }

    public int Watts() {
        return 9;
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Heater.java',
          source: `class Heater implements Device {
    @Override
    public String name() {
        return "Heater";
    }

    @Override
    public int watts() {
        return 1500;
    }
}
`,
        },
        {
          name: 'Lamp.java',
          source: `class Lamp implements Device {
    @Override
    public String name() {
        return "Lamp";
    }

    @Override
    public int watts() {
        return 9;
    }
}
`,
        },
      ],
      support: [
        {
          name: 'Device.java',
          source: `interface Device {
    String name();

    // Things that need no power can leave this as it is.
    default int watts() {
        return 0;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    static int total(Device[] devices) {
        int sum = 0;
        for (Device device : devices) {
            sum = sum + device.watts();
        }
        return sum;
    }

    public static void main(String[] args) {
        Device[] house = { new Heater(), new Lamp(), new Lamp() };
        for (Device device : house) {
            System.out.println(device.name() + ": " + device.watts() + " watts");
        }
        System.out.println("Total: " + total(house) + " watts");
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'Seen as a Device, the heater uses 1500 watts', assert: '{ Device d = new Heater(); return Check.same(1500, d.watts()); }' },
        { id: 't2', description: 'Seen as a Device, the lamp uses 9 watts', assert: '{ Device d = new Lamp(); return Check.same(9, d.watts()); }' },
        { id: 't3', description: '@Override stands above both methods in Heater.java and in Lamp.java', assert: 'Check.same("2 and 2", (Check.source("Heater.java").split("@Override", -1).length - 1) + " and " + (Check.source("Lamp.java").split("@Override", -1).length - 1))' },
        { id: 't4', description: 'The program prints a total of 1518 watts', assert: 'Check.same("Heater: 1500 watts\\nLamp: 9 watts\\nLamp: 9 watts\\nTotal: 1518 watts", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'The interface has a default method called `watts`. The heater wrote `watt`, and the lamp wrote `Watts` with a capital letter.\n\nFor Java, those are new methods with other names. That is allowed, so there was no message, and the default answer 0 was used.\n\nWith `@Override` above it, a wrong name does not build. That is the whole reason to write it.',
    },
    {
      kind: 'match',
      id: 'who-knows-what',
      title: 'Who Does What?',
      brief: 'An app sends messages to customers, by email or by text message. Drop each job on the part that does it.',
      difficulty: 2,
      xp: 60,
      hints: ['The interface says what, a class says how.', 'The code that uses a part should know as little as possible about it.'],
      targets: [
        { id: 'interface', label: 'interface Sender', detail: 'The agreement' },
        { id: 'class', label: 'class EmailSender', detail: 'One way to do it' },
        { id: 'user', label: 'class Shop', detail: 'Uses a Sender' },
      ],
      cards: [
        { id: 'c1', label: 'Lists the method `void send(String text);` without code', targetId: 'interface', wrongFeedback: 'A method without code belongs in the agreement.' },
        { id: 'c2', label: 'Has the code that writes the email', targetId: 'class', wrongFeedback: 'Real code for one way of sending belongs in the class for that way.' },
        { id: 'c3', label: 'Gets a Sender in its constructor, and does not ask which one', targetId: 'user', wrongFeedback: 'This is the part that uses a sender, whatever kind it is.' },
        { id: 'c4', label: 'Must have `@Override` above its send method', targetId: 'class', wrongFeedback: 'The class fills in the method from the agreement, so the note goes there.' },
        { id: 'c5', label: 'Does not change when text messages are added', targetId: 'user', wrongFeedback: 'The part that only uses a Sender does not care about a new kind.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'What, Not How',
      brief: 'Decide which code runs, and what Java refuses.',
      difficulty: 3,
      xp: 90,
      hints: ['Look at what comes after `new`. That object decides which code runs.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `interface Shape {
    int area();
}

class Square implements Shape {
    private final int side;

    Square(int side) {
        this.side = side;
    }

    @Override
    public int area() {
        return side * side;
    }
}

class Strip implements Shape {
    @Override
    public int area() {
        return 10;
    }
}

Shape a = new Square(3);
Shape b = new Strip();
System.out.println(a.area() + b.area());`,
          accept: ['19'], explanation: 'The square gives 9 and the strip gives 10. Both are numbers, so + makes a sum.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading', prompt: 'Why does this not build?', codeLanguage: 'java',
          code: `interface Animal {
    String sound();
}

class Cat implements Animal {
}`,
          options: [
            { id: 'a', text: 'Animal needs a constructor', feedback: 'An interface never has a constructor.' },
            { id: 'b', text: 'Cat signed up for Animal, but has no method sound' },
            { id: 'c', text: 'The method in Animal has no code', feedback: 'That is normal in an interface.' },
          ],
          correct: ['b'], explanation: 'A class that implements an interface must have every method that has no code there.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `interface Greeter {
    default String greet() {
        return "Hello";
    }
}

class Quiet implements Greeter {
}

class Loud implements Greeter {
    @Override
    public String greet() {
        return "HEY";
    }
}

Greeter first = new Loud();
Greeter second = new Quiet();
System.out.println(first.greet() + " " + second.greet());`,
          accept: ['HEY Hello'], explanation: 'Loud has its own method. Quiet uses the default one.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept', prompt: 'What does `@Override` do for you?',
          options: [
            { id: 'a', text: 'It makes the method run faster', feedback: 'It changes nothing about how the program runs.' },
            { id: 'b', text: 'It makes the method public', feedback: 'You still have to write public yourself.' },
            { id: 'c', text: 'It makes the compiler check that the method really was agreed on' },
          ],
          correct: ['c'], explanation: 'If the name or the values do not fit, the program does not build. So you find the mistake at once.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'A `Till` gets a `Discount` in its constructor. You want to add a birthday discount. What do you change in `Till`?',
          options: [
            { id: 'a', text: 'Nothing. You write a new class that implements Discount' },
            { id: 'b', text: 'You add an if for birthdays', feedback: 'Then the till would have to know every kind of discount.' },
            { id: 'c', text: 'You add a second constructor for birthdays', feedback: 'The one it has already takes every Discount.' },
          ],
          correct: ['a'], explanation: 'The till knows only the interface, so it works with every class behind it.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading', prompt: '`Song` implements `Playable`, and Song also has a method `lyrics()`. What is wrong here?', codeLanguage: 'java',
          code: `Playable item = new Song("Rain", 200);
System.out.println(item.lyrics());`,
          options: [
            { id: 'a', text: 'A Song does not fit in a Playable variable', feedback: 'It does, because Song implements Playable.' },
            { id: 'b', text: 'lyrics must be static', feedback: 'It belongs to one song, so it should not be.' },
            { id: 'c', text: 'Nothing, this works', feedback: 'Java looks at the type of the variable to see which calls are allowed.' },
            { id: 'd', text: 'Through a Playable variable, you can only call what Playable lists' },
          ],
          correct: ['d'], explanation: 'The variable could also hold a podcast, which has no lyrics. So Java refuses to build this.',
        },
      ],
    },
  ],
  masteryRequires: ['playlist', 'quiz'],
};

/* ================================================================== */
/* java.inheritance                                                     */
/* ================================================================== */

const inheritance: Lesson = {
  estimatedMinutes: 60,
  objectives: [
    { id: 'o1', text: 'Build a class on top of another one with extends and super.' },
    { id: 'o2', text: 'Replace a method of the class above, and predict which version runs.' },
    { id: 'o3', text: 'Use an abstract class for a plan that is not finished yet.' },
    { id: 'o4', text: 'Write toString, so that printing an object says something useful.' },
    { id: 'o5', text: 'Choose between "is a" and "has a".' },
  ],
  newTerms: [
    { term: 'inheritance', plain: 'A class starts with everything another class has, and adds its own things.', concept: 'java-inheritance' },
    { term: 'superclass', plain: 'The class you build on. Many people call it the parent class.', concept: 'java-inheritance' },
    { term: 'subclass', plain: 'The class that builds on another one. Many people call it the child class.', concept: 'java-inheritance' },
    { term: 'override', plain: 'To write your own version of a method that the class above already has.' },
    { term: 'abstract class', plain: 'An unfinished class. You cannot make objects from it, only from classes that finish it.', concept: 'java-inheritance' },
    { term: 'Object', plain: 'The class at the very top. Every class in Java builds on it, even if you do not write so.' },
    { term: 'sealed', plain: 'A sealed class or interface lists the only classes that may build on it.', concept: 'java-inheritance' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Grandma\'s basic cake',
      intro: 'A cookbook has one page for a basic cake. Other pages say: "Make the basic cake, but add this."',
      pairs: [
        { icon: '🍰', everyday: 'The page with the basic cake', idea: 'The [[superclass]]: what all of them share' },
        { icon: '🍫', everyday: 'The chocolate cake: the basic one, plus chocolate', idea: 'A [[subclass]]: it `extends` the basic one' },
        { icon: '✏️', everyday: '"Bake it for 50 minutes, not 40"', idea: 'To [[override]] a method: this version replaces the old one' },
        { icon: '❓', everyday: 'A page that says "add a filling of your choice"', idea: 'An [[abstract class]]: you must finish it first' },
      ],
      limits: 'A cook can mix two recipes. A Java class can extend only one other class.',
    },
    {
      kind: 'text',
      heading: 'Build on what is there',
      body: 'A bus company has employees. Every employee has a name. Drivers have a name too, and also a bus.\n\nYou could copy the name into a second class. With [[inheritance]] you do not have to: `Driver extends Employee`.\n\nA driver then has everything an employee has. It adds a bus of its own.',
    },
    {
      kind: 'code',
      heading: 'The smallest example',
      language: 'java',
      code: `class Vehicle {
    String honk() {
        return "Beep!";
    }
}

class Tram extends Vehicle {       // a tram is a vehicle
    int stops = 12;                // and adds something of its own
}

Tram tram = new Tram();
System.out.println(tram.honk());   // Beep!
System.out.println(tram.stops);    // 12`,
      caption: 'Tram has no method honk in its own code. The word `extends` gives it everything that Vehicle has.',
    },
    {
      kind: 'code',
      heading: 'When the class above has a constructor',
      language: 'java',
      code: `class Employee {
    private final String name;

    Employee(String name) {
        this.name = name;
    }

    String getName() {
        return name;
    }
}

class Driver extends Employee {        // a driver is an employee
    private final int bus;

    Driver(String name, int bus) {
        super(name);                   // let Employee do its part
        this.bus = bus;
    }

    int getBus() {
        return bus;
    }
}

Driver ada = new Driver("Ada", 7);
System.out.println(ada.getName() + " drives bus " + ada.getBus());`,
      caption: '`getName` was never written in Driver. It comes from Employee.',
    },
    {
      kind: 'text',
      heading: 'What super(...) does',
      body: 'A driver has an employee part inside. That part must be set up as well, by a constructor of `Employee`.\n\n`super(name)` calls it. It is normally the first line of the constructor.\n\nThe field `name` is private, so `Driver` cannot use it directly. It uses `getName()`, like everybody else. There is also the word `protected`. It opens a field or a method to [[subclass|subclasses]]. Use it rarely.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Constructors are not passed on',
      body: 'Everything else comes along, but each class needs its own constructors.\n\nIf you leave out `super(...)`, Java calls the empty constructor of the class above for you. If there is none, you see "constructor Employee in class Employee cannot be applied to given types".\n\nThe message looks odd, because it points at your Driver. The fix is to write `super(name);` there.',
    },
    {
      kind: 'code',
      heading: 'Replace a method',
      language: 'java',
      code: `class Vehicle {
    String honk() {
        return "Beep!";
    }
}

class Ship extends Vehicle {
    @Override
    String honk() {                // this version replaces the old one
        return "Hooot!";
    }
}

System.out.println(new Vehicle().honk());   // Beep!
System.out.println(new Ship().honk());      // Hooot!`,
      caption: 'To [[override]] means to write your own version of a method from above. The normal vehicle keeps the old one.',
    },
    {
      kind: 'trace',
      heading: 'Which describe runs?',
      intro: 'Driver has its own version of describe. Follow the constructor first, then the call.',
      language: 'java',
      code: `class Employee {
    private final String name;

    Employee(String name) {
        this.name = name;
    }

    String describe() {
        return name + " works here";
    }
}

class Driver extends Employee {
    private final int bus;

    Driver(String name, int bus) {
        super(name);
        this.bus = bus;
    }

    @Override
    String describe() {
        return super.describe() + " and drives bus " + bus;
    }
}

public class Main {
    public static void main(String[] args) {
        Employee ada = new Driver("Ada", 7);
        System.out.println(ada.describe());
    }
}`,
      steps: [
        { line: 29, say: 'Make a driver. The variable has the type Employee. That fits, because a driver is an employee.' },
        { line: 17, say: 'The constructor of Driver starts, and hands the name up to Employee.', vars: { name: '"Ada"', bus: '7' } },
        { line: 5, say: 'Employee fills its own field.', vars: { name: '"Ada"' } },
        { line: 18, say: 'Back in Driver, the bus is filled in.', vars: { name: '"Ada"', bus: '7' } },
        { line: 30, say: 'Call describe. Java looks at the object, not at the type of the variable. It is a Driver.', vars: { ada: 'Driver: Ada, bus 7' } },
        { line: 23, say: 'So the version in Driver runs. It asks for the old version first.', vars: { ada: 'Driver: Ada, bus 7' } },
        { line: 9, say: '`super.describe()` runs the version in Employee. It gives back "Ada works here".', vars: { name: '"Ada"' } },
        { line: 23, say: 'Driver adds its own part to the end.', vars: { bus: '7' } },
        { line: 30, say: 'The whole text is printed.', vars: { ada: 'Driver: Ada, bus 7' }, out: 'Ada works here and drives bus 7' },
      ],
    },
    {
      kind: 'text',
      heading: 'Keep the old result and add to it',
      body: 'Write `@Override` above your version, as you do with an interface. Then Java checks the name for you.\n\nYou often want the old result plus something more. `super.describe()` gives you the old result.\n\nDo not forget the word `super`. A plain `describe()` in that place would call itself again and again, until the program stops with a `StackOverflowError`.',
    },
    {
      kind: 'code',
      heading: 'An unfinished class',
      language: 'java',
      code: `abstract class Employee {
    private final String name;

    Employee(String name) {
        this.name = name;
    }

    abstract int monthlyPay();         // no code: each kind must say it

    String payslip() {                 // finished, and shared by all
        return name + " gets " + monthlyPay();
    }
}

class Helper extends Employee {
    private final int hours;

    Helper(String name, int hours) {
        super(name);
        this.hours = hours;
    }

    @Override
    int monthlyPay() {
        return hours * 15;
    }
}

System.out.println(new Helper("Tom", 40).payslip());   // Tom gets 600`,
      caption: 'You cannot write new Employee(...) any more. An employee is always a certain kind.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'Abstract class or interface?',
      body: 'Both can list methods that others must write.\n\nAn [[abstract class]] can also have fields and a constructor. But a class can extend only one class.\n\nAn interface cannot store values for each object. But a class can implement many of them. If you are not sure, start with an interface.',
    },
    {
      kind: 'code',
      heading: 'Every class extends Object',
      language: 'java',
      code: `class Stop {
    private final String street;

    Stop(String street) {
        this.street = street;
    }

    @Override
    public String toString() {
        return "Stop at " + street;
    }
}

Stop stop = new Stop("Hill Road");
System.out.println(stop);              // Stop at Hill Road
System.out.println("Next: " + stop);   // Next: Stop at Hill Road`,
      caption: 'println and + call toString for you.',
    },
    {
      kind: 'text',
      heading: 'Where toString comes from',
      body: 'If a class extends nothing, it extends [[Object]]. So every object has a few methods from the start, and `toString` is one of them.\n\nThe version in Object is not very helpful. It prints the class name, an @ and some letters and digits, such as `Stop@4e50df2e`.\n\nWrite your own, and it must be `public`. It makes looking for mistakes much easier.',
    },
    {
      kind: 'pipeline',
      heading: 'Is a, or has a?',
      intro: 'Extending looks handy, so people use it too often. Step through one example.',
      stages: [
        { name: 'The idea', detail: 'A bus needs an engine, and Engine already has a method start. So why not extend it?', view: 'Bus extends Engine' },
        { name: 'Say it out loud', detail: '"A bus is an engine" is wrong. "A bus has an engine" is right.', view: 'Bus IS A Engine ?   no\nBus HAS A Engine ?  yes' },
        { name: 'What would go wrong', detail: 'A bus would get every method of the engine, such as changeOil. And it could never have two engines.', view: 'bus.changeOil()   ???' },
        { name: 'Better: keep it as a part', detail: 'The bus stores an engine in a private field. It offers only what makes sense for a bus.', view: 'Bus\n  private final Engine engine' },
      ],
    },
    {
      kind: 'code',
      heading: 'A bus has an engine',
      language: 'java',
      code: `class Engine {
    String start() {
        return "Brumm";
    }
}

class Bus {
    private final Engine engine = new Engine();   // has a

    String leave() {
        return engine.start() + ", doors closed";
    }
}

System.out.println(new Bus().leave());`,
      caption: 'When you are not sure, prefer a part over extends. You can swap a part later.',
    },
    {
      kind: 'text',
      heading: 'Closing the door: final and sealed',
      body: 'Sometimes nobody should build on your class.\n\n- `final class Ticket` cannot be extended at all. Java\'s own `String` is final.\n- `sealed interface Payment permits Card, Cash` allows exactly these two classes, and no others.\n\nA class that is allowed by a [[sealed]] type must say how it goes on. The simplest choice is to make it `final` too.\n\nYou will not need this often. But now you can read it.',
    },
    {
      kind: 'code',
      heading: 'What sealed looks like',
      language: 'java',
      code: `sealed interface Payment permits Card, Cash { }

final class Card implements Payment { }

final class Cash implements Payment { }`,
      caption: 'The word permits means "allows". If a third class tries to implement Payment, the compiler refuses it.',
    },
    {
      kind: 'summary',
      points: [
        'class Driver extends Employee: a driver has everything an employee has, and more.',
        'super(...) calls the constructor above. super.describe() calls the old version of a method.',
        'The object decides which version of a method runs, not the type of the variable.',
        'An abstract class is unfinished: others must fill in its abstract methods.',
        'Extend only when "is a" is true. Otherwise, keep the other object as a part.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Extending a class only to reuse one of its methods.', why: 'You get all its other methods too, and a change in that class can break yours.', fix: 'Keep an object of that class in a private field, and call the method on it.' },
    { mistake: 'Declaring the same field again in the subclass.', why: 'Then the object has two fields with the same name. One is filled and the other is not.', fix: 'Leave the field in the superclass, and read it with a method such as `getName()`.' },
    { mistake: 'Writing `describe()` where you mean `super.describe()`.', why: 'The method calls itself without an end, until Java stops the program.', fix: 'Write `super.` in front, to get the version from the class above.' },
  ],
  realWorld: [
    'In programs with windows, a button class often builds on a general class for everything you can see on the screen.',
    'Java\'s own number classes, such as `Integer` and `Double`, all extend one abstract class called `Number`.',
    'Many teams have a rule: at most one or two levels of extends. More levels are hard to follow.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'first-subclass',
      title: 'Warm-Up: A Dog Is a Pet',
      brief: 'The class Pet is ready. Build Dog on top of it, and give the dog its own sound.',
      difficulty: 1,
      xp: 50,
      hints: [
        'The first line becomes `class Dog extends Pet {`.',
        'In the constructor, hand the name up: `super(name);`.',
        'Write `@Override` and then the same first line as in Pet: `String sound() {`. Give back `"Woof"`.',
        'Do jobs 1 and 2 together before you press Run. Without `super(name);`, Java refuses to build.',
      ],
      starter: [
        {
          name: 'Dog.java',
          source: `// 1. Let this class extend Pet.
class Dog {
    Dog(String name) {
        // 2. Hand the name up to Pet with super.
    }

    // 3. Override sound(). A dog says Woof.
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Pet pet = new Pet("Coco");
        System.out.println(pet.describe());

        // 4. Make a Dog called Rex, and print its describe() too.
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Dog.java',
          source: `// 1. Let this class extend Pet.
class Dog extends Pet {
    Dog(String name) {
        // 2. Hand the name up to Pet with super.
        super(name);
    }

    // 3. Override sound(). A dog says Woof.
    @Override
    String sound() {
        return "Woof";
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Pet pet = new Pet("Coco");
        System.out.println(pet.describe());

        // 4. Make a Dog called Rex, and print its describe() too.
        Dog dog = new Dog("Rex");
        System.out.println(dog.describe());
    }
}
`,
        },
      ],
      support: [
        {
          name: 'Pet.java',
          source: `class Pet {
    private final String name;

    Pet(String name) {
        this.name = name;
    }

    String sound() {
        return "nothing";
    }

    String describe() {
        return name + " says " + sound();
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'Dog extends Pet', assert: found('Pet.class.isAssignableFrom(Dog.class)', 'a Dog that extends Pet', 'a class that does not extend Pet') },
        { id: 't2', description: 'A dog says Woof', assert: 'Check.same("Woof", new Dog("Bo").sound())' },
        { id: 't3', description: 'A dog called Bo describes itself: Bo says Woof', assert: 'Check.same("Bo says Woof", new Dog("Bo").describe())' },
        { id: 't4', description: 'The program prints one line for Coco and one for Rex', assert: 'Check.same("Coco says nothing\\nRex says Woof", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'theme-park',
      title: 'Tickets for the Theme Park',
      brief: 'A theme park sells three kinds of tickets. They share a name on the ticket, but each has its own price. Finish the classes.',
      difficulty: 3,
      xp: 130,
      hints: [
        'Write `abstract` in front of `class Ticket`, and also in front of the method. That method ends with a semicolon.',
        'In ChildTicket, `super.price()` gives you the price of a day ticket.',
        'AnnualPass needs `extends Ticket`, and `super(visitor);` in its constructor.',
        'For the pass, `super.toString()` gives you the normal text. Then add the rest.',
      ],
      starter: [
        {
          name: 'Ticket.java',
          source: `// 1. Make this class abstract, and price() an abstract method.
class Ticket {
    private final String visitor;

    Ticket(String visitor) {
        this.visitor = visitor;
    }

    int price() {
        return 0;
    }

    // 2. Give back a text like this: Mia pays 30 euros
    @Override
    public String toString() {
        return "";
    }
}
`,
        },
        {
          name: 'ChildTicket.java',
          source: `class ChildTicket extends DayTicket {
    ChildTicket(String visitor) {
        super(visitor);
    }

    // 3. Override price(). A child pays half of what a day ticket costs.
    //    Use super.price(), so that it stays right when the price changes.
}
`,
        },
        {
          name: 'AnnualPass.java',
          source: `// 4. Let this class extend Ticket. Its price is 120.
class AnnualPass {
    AnnualPass(String visitor) {
    }

    // 5. Override toString(). Use the text from Ticket, and add
    //    (all year) like this: Mia pays 120 euros (all year)
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // 6. Add an annual pass for Zoe at the end.
        Ticket[] tickets = { new DayTicket("Mia"), new ChildTicket("Ben") };

        for (Ticket ticket : tickets) {
            System.out.println(ticket);
        }
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Ticket.java',
          source: `// 1. Make this class abstract, and price() an abstract method.
abstract class Ticket {
    private final String visitor;

    Ticket(String visitor) {
        this.visitor = visitor;
    }

    abstract int price();

    // 2. Give back a text like this: Mia pays 30 euros
    @Override
    public String toString() {
        return visitor + " pays " + price() + " euros";
    }
}
`,
        },
        {
          name: 'ChildTicket.java',
          source: `class ChildTicket extends DayTicket {
    ChildTicket(String visitor) {
        super(visitor);
    }

    // 3. Override price(). A child pays half of what a day ticket costs.
    //    Use super.price(), so that it stays right when the price changes.
    @Override
    int price() {
        return super.price() / 2;
    }
}
`,
        },
        {
          name: 'AnnualPass.java',
          source: `// 4. Let this class extend Ticket. Its price is 120.
class AnnualPass extends Ticket {
    AnnualPass(String visitor) {
        super(visitor);
    }

    @Override
    int price() {
        return 120;
    }

    // 5. Override toString(). Use the text from Ticket, and add
    //    (all year) like this: Mia pays 120 euros (all year)
    @Override
    public String toString() {
        return super.toString() + " (all year)";
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // 6. Add an annual pass for Zoe at the end.
        Ticket[] tickets = { new DayTicket("Mia"), new ChildTicket("Ben"), new AnnualPass("Zoe") };

        for (Ticket ticket : tickets) {
            System.out.println(ticket);
        }
    }
}
`,
        },
      ],
      support: [
        {
          name: 'DayTicket.java',
          source: `class DayTicket extends Ticket {
    DayTicket(String visitor) {
        super(visitor);
    }

    @Override
    int price() {
        return 30;
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'Ticket is abstract, and so is its method price', assert: `${found('java.lang.reflect.Modifier.isAbstract(Ticket.class.getModifiers())', 'an abstract class Ticket', 'a Ticket that is not abstract')} && ${found('java.lang.reflect.Modifier.isAbstract(Ticket.class.getDeclaredMethod("price").getModifiers())', 'an abstract method price', 'a price method with code')}` },
        { id: 't2', description: 'A day ticket for Lena prints Lena pays 30 euros', assert: 'Check.same("Lena pays 30 euros", String.valueOf(new DayTicket("Lena")))' },
        { id: 't3', description: 'A child ticket costs 15, and the text says so too', assert: '{ Ticket t = new ChildTicket("Finn"); return Check.same("15, Finn pays 15 euros", t.price() + ", " + t); }' },
        { id: 't4', description: 'ChildTicket asks for the day price with super.price()', assert: codeHas('ChildTicket.java', ['super.price()'], 'super.price() in ChildTicket.java', 'no super.price() in ChildTicket.java') },
        { id: 't5', description: 'An annual pass is a Ticket and costs 120', assert: '{ Ticket t = new AnnualPass("Lena"); return Check.same(120, t.price()); }' },
        { id: 't6', description: 'An annual pass for Lena prints Lena pays 120 euros (all year)', assert: 'Check.same("Lena pays 120 euros (all year)", String.valueOf(new AnnualPass("Lena")))' },
        { id: 't7', description: 'The program prints the tickets of Mia, Ben and Zoe', assert: 'Check.same("Mia pays 30 euros\\nBen pays 15 euros\\nZoe pays 120 euros (all year)", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'boat-hire',
      title: 'Bug Hunt: The Boat Hire',
      brief: 'A boat hire added sailing boats to its program. Since then it stops with an error. Behind that error, a second mistake is waiting. Fix both in SailBoat.java.',
      difficulty: 4,
      xp: 130,
      hints: [
        'The error names the method `describe` in SailBoat. Which method does it call in its own first step?',
        'After the first fix, the sign says "Ask for null". How many fields called `name` does a SailBoat have?',
        'Delete the extra field. Boat has a method that gives you the name.',
      ],
      starter: [{
        name: 'SailBoat.java',
        source: `class SailBoat extends Boat {
    private String name;
    private final int sails;

    SailBoat(String name, int seats, int sails) {
        super(name, seats);
        this.sails = sails;
    }

    // The text of a normal boat, plus the number of sails.
    @Override
    String describe() {
        return describe() + ", " + sails + " sails";
    }

    String sign() {
        return "Ask for " + name;
    }
}
`,
      }],
      solution: [{
        name: 'SailBoat.java',
        source: `class SailBoat extends Boat {
    private final int sails;

    SailBoat(String name, int seats, int sails) {
        super(name, seats);
        this.sails = sails;
    }

    // The text of a normal boat, plus the number of sails.
    @Override
    String describe() {
        return super.describe() + ", " + sails + " sails";
    }

    String sign() {
        return "Ask for " + getName();
    }
}
`,
      }],
      support: [
        {
          name: 'Boat.java',
          source: `class Boat {
    private final String name;
    private final int seats;

    Boat(String name, int seats) {
        this.name = name;
        this.seats = seats;
    }

    String getName() {
        return name;
    }

    String describe() {
        return name + ", " + seats + " seats";
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Boat small = new Boat("Duck", 2);
        SailBoat big = new SailBoat("Albatross", 6, 2);
        System.out.println(small.describe());
        System.out.println(big.describe());
        System.out.println(big.sign());
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'describe gives the text of a normal boat, then the sails', assert: 'Check.same("Gull, 4 seats, 3 sails", new SailBoat("Gull", 4, 3).describe())' },
        { id: 't2', description: 'sign gives the name of the boat', assert: 'Check.same("Ask for Gull", new SailBoat("Gull", 4, 3).sign())' },
        { id: 't3', description: 'A sailing boat still works as a normal Boat', assert: '{ Boat b = new SailBoat("Tern", 5, 1); return Check.same("Tern / Tern, 5 seats, 1 sails", b.getName() + " / " + b.describe()); }' },
        { id: 't4', description: 'The program prints all three lines', assert: 'Check.same("Duck, 2 seats\\nAlbatross, 6 seats, 2 sails\\nAsk for Albatross", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'There were two mistakes:\n\n- `describe()` called itself instead of the version in Boat. Each call started another one, until Java ran out of room. The word `super.` was missing.\n- `private String name;` made a second field with the same name. Boat filled its own field, and the new one stayed null.\n\nA subclass already has what the class above has. Ask for it, and do not declare it again.',
    },
    {
      kind: 'match',
      id: 'is-or-has',
      title: 'Is a, or Has a?',
      brief: 'Say each sentence in your head with "is a" and with "has a". Then drop the pair where it belongs.',
      difficulty: 2,
      xp: 60,
      hints: ['Extend only when every one of the first is also one of the second.'],
      targets: [
        { id: 'is', label: 'Is a', detail: 'Extending makes sense' },
        { id: 'has', label: 'Has a', detail: 'Keep it as a part' },
      ],
      cards: [
        { id: 'c1', label: 'Truck and Vehicle', targetId: 'is', wrongFeedback: 'Every truck is a vehicle.' },
        { id: 'c2', label: 'House and Kitchen', targetId: 'has', wrongFeedback: 'A house is not a kitchen. It contains one.' },
        { id: 'c3', label: 'Phone and Battery', targetId: 'has', wrongFeedback: 'A phone is not a battery. It needs one inside.' },
        { id: 'c4', label: 'SavingsAccount and Account', targetId: 'is', wrongFeedback: 'A savings account is an account, with something extra.' },
        { id: 'c5', label: 'Team and Player', targetId: 'has', wrongFeedback: 'A team is not a player. It has several of them.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Above and Below',
      brief: 'Follow calls up and down between classes.',
      difficulty: 3,
      xp: 90,
      hints: ['Find the class after `new`. Look for the method there first, then in the class above.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `class Bird {
    String sound() {
        return "chirp";
    }

    String twice() {
        return sound() + " " + sound();
    }
}

class Duck extends Bird {
    @Override
    String sound() {
        return "quack";
    }
}

Bird bird = new Duck();
System.out.println(bird.twice());`,
          accept: ['quack quack'], explanation: 'The object is a Duck. So even the method in Bird uses the sound of the duck.',
        },
        {
          id: 'q2', type: 'choice', style: 'code-reading', prompt: 'Why does this not build?', codeLanguage: 'java',
          code: `class Plant {
    private final String name;

    Plant(String name) {
        this.name = name;
    }
}

class Rose extends Plant {
    Rose() {
        System.out.println("A new rose");
    }
}`,
          options: [
            { id: 'a', text: 'Rose must have a field called name', feedback: 'The field is in the Plant part already.' },
            { id: 'b', text: 'A constructor cannot print', feedback: 'It can. It is ordinary code.' },
            { id: 'c', text: 'Rose does not call super(...) with a name, and Plant has no empty constructor' },
          ],
          correct: ['c'], explanation: 'With `super("rose");` in the constructor of Rose, it builds.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `class Base {
    Base() {
        System.out.print("floor ");
    }
}

class Tower extends Base {
    Tower() {
        System.out.println("roof");
    }
}

Tower tower = new Tower();`,
          accept: ['floor roof'], explanation: 'Base has an empty constructor, so Java calls it by itself. The part from above is set up first.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept', prompt: 'What can you not do with an abstract class?',
          options: [
            { id: 'a', text: 'Make an object from it with new' },
            { id: 'b', text: 'Give it fields', feedback: 'It can have fields, like any other class.' },
            { id: 'c', text: 'Give it finished methods', feedback: 'It can have both finished and unfinished methods.' },
          ],
          correct: ['a'], explanation: 'It is unfinished. You make objects from a class that extends it and fills in the rest.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'You write a class `Office`. It needs to print, and there is a class `Printer` with a method `print`. What do you do?',
          options: [
            { id: 'a', text: 'Office extends Printer', feedback: 'An office is not a printer. It would also get every other method of the printer.' },
            { id: 'b', text: 'Office gets a private field with a Printer' },
            { id: 'c', text: 'Copy the code of print into Office', feedback: 'Then you have to fix every mistake twice.' },
          ],
          correct: ['b'], explanation: 'An office has a printer. As a part, you can also swap it for another one.',
        },
        {
          id: 'q6', type: 'choice', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `class Coin {
    private final int value = 2;

    @Override
    public String toString() {
        return "coin of " + value;
    }
}

System.out.println("A " + new Coin());`,
          options: [
            { id: 'a', text: 'A Coin@ and some letters and digits', feedback: 'That is what you get without your own toString.' },
            { id: 'b', text: 'It does not build, because nobody calls toString', feedback: 'Java calls it for you when an object is glued to text.' },
            { id: 'c', text: 'A 2', feedback: 'toString gives back the whole text, not only the number.' },
            { id: 'd', text: 'A coin of 2' },
          ],
          correct: ['d'], explanation: 'Gluing an object to text uses its toString method.',
        },
      ],
    },
  ],
  masteryRequires: ['theme-park', 'quiz'],
};

/* ================================================================== */
/* java.records-enums                                                   */
/* ================================================================== */

const recordsEnums: Lesson = {
  estimatedMinutes: 55,
  objectives: [
    { id: 'o1', text: 'Write a record for plain data, and use what Java adds for free.' },
    { id: 'o2', text: 'Compare two records with equals, and say why == is not enough.' },
    { id: 'o3', text: 'Get a changed copy of a record, because the record itself never changes.' },
    { id: 'o4', text: 'Write an enum, also one with a field.' },
    { id: 'o5', text: 'Write a switch that covers every value of an enum.' },
  ],
  newTerms: [
    { term: 'record', plain: 'A short class for plain data. Its values are set once and never change.', concept: 'java-records' },
    { term: 'accessor', plain: 'The method that gives back one value of a record. It has the same name as the value.' },
    { term: 'compact constructor', plain: 'A short constructor in a record. It checks or corrects the values before they are stored.' },
    { term: 'enum', plain: 'A type with a fixed list of possible values.', concept: 'java-enums' },
    { term: 'toString', plain: 'A method that gives back a text about an object. `println` uses it when you print one.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'A printed receipt and a row of boxes',
      intro: 'You buy a T-shirt. Two pieces of paper are part of that, and Java has something like both.',
      pairs: [
        { icon: '🧾', everyday: 'A printed receipt: nobody writes on it later', idea: 'The [[record]]: its values stay as they are' },
        { icon: '🖨️', everyday: 'Something is wrong? Print a new receipt', idea: 'You make a new record with the changed value' },
        { icon: '☑️', everyday: 'An order form with boxes: small, medium, large', idea: 'An [[enum]]: you pick one value from a fixed list' },
        { icon: '🚫', everyday: 'There is no box for "sort of big"', idea: 'Any other value does not even build' },
      ],
      limits: 'Two receipts are two pieces of paper. Two records with the same values count as equal.',
    },
    {
      kind: 'text',
      heading: 'A lot of code for little data',
      body: 'Say that a shop needs shirts with a colour and a price. With a normal class, you write two private fields, a constructor and two getters.\n\nThat is about 15 lines, and none of them is interesting. They are the same in every such class.\n\nWith a record, you say it in one line. Java writes the rest for you.',
    },
    {
      kind: 'code',
      heading: 'The long way: a normal class',
      language: 'java',
      code: `class Shirt {
    private final String colour;
    private final int cents;

    Shirt(String colour, int cents) {
        this.colour = colour;
        this.cents = cents;
    }

    String colour() {
        return colour;
    }

    int cents() {
        return cents;
    }
}

System.out.println(new Shirt("red", 1500).colour());   // red`,
      caption: 'Nothing here is a surprise. Every class that only holds data looks like this.',
    },
    {
      kind: 'code',
      heading: 'The short way: one line is enough',
      language: 'java',
      code: `record Shirt(String colour, int cents) { }

Shirt shirt = new Shirt("red", 1500);
System.out.println(shirt.colour());   // red
System.out.println(shirt.cents());    // 1500
System.out.println(shirt);            // Shirt[colour=red, cents=1500]`,
      caption: 'The values stand in round brackets after the name. The braces can stay empty.',
    },
    {
      kind: 'steps',
      heading: 'What you get for free',
      steps: [
        { title: 'Private fields', detail: 'One for each value. They are also final, so they are set once.' },
        { title: 'A constructor', detail: 'It wants all the values, in the same order: `new Shirt("red", 1500)`.' },
        { title: 'Accessors', detail: 'An [[accessor]] gives back one value. It is called `cents()`, not getCents().' },
        { title: 'equals', detail: 'Two shirts are equal when all their values are equal.' },
        { title: 'toString', detail: 'A readable text with all the values. `println` uses it.' },
      ],
    },
    {
      kind: 'code',
      heading: 'The same shirt, or an equal one?',
      language: 'java',
      code: `record Shirt(String colour, int cents) { }

Shirt a = new Shirt("red", 1500);
Shirt b = new Shirt("red", 1500);
System.out.println(a == b);        // false: two objects
System.out.println(a.equals(b));   // true: the same values`,
      caption: 'You know this from text: use equals to compare what is inside.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '== asks another question',
      body: '`==` asks: "Are these one and the same object?" `equals` asks: "Do they hold the same values?"\n\nFor records you nearly always want `equals`.\n\nA normal class is different. Its `equals` does the same as `==`, until somebody writes a better one. For a record, Java does that work.',
    },
    {
      kind: 'trace',
      heading: 'Records never change',
      intro: 'You can give a record methods of its own. Watch what happens to the shirt when it gets cheaper.',
      language: 'java',
      code: `record Shirt(String colour, int cents) {
    Shirt cheaper(int by) {
        return new Shirt(colour, cents - by);
    }
}

public class Main {
    public static void main(String[] args) {
        Shirt shirt = new Shirt("red", 1500);
        shirt.cheaper(300);
        System.out.println(shirt.cents());
        Shirt sale = shirt.cheaper(300);
        System.out.println(sale.cents());
        System.out.println(shirt.cents());
    }
}`,
      steps: [
        { line: 9, say: 'Make a shirt for 1500 cents.', vars: { shirt: 'red, 1500' } },
        { line: 10, say: 'Call `cheaper`. We do not store what it gives back.', vars: { shirt: 'red, 1500' } },
        { line: 3, say: 'The method makes a new shirt for 1200. The old one is not touched.', vars: { by: '300' } },
        { line: 11, say: 'The new shirt is lost, because no variable points at it. Our shirt still costs 1500.', vars: { shirt: 'red, 1500' }, out: '1500' },
        { line: 12, say: 'Now we keep the new shirt in a variable.', vars: { shirt: 'red, 1500', sale: 'red, 1200' } },
        { line: 13, say: 'The new shirt is cheaper.', vars: { shirt: 'red, 1500', sale: 'red, 1200' }, out: '1200' },
        { line: 14, say: 'The first one still has its old price.', vars: { shirt: 'red, 1500', sale: 'red, 1200' }, out: '1500' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why is that good?',
      body: 'A shirt that cannot change is easy to trust. You can hand it to any other part of the program, and it comes back the same.\n\n`shirt.cents = 5` does not build. There is no way to put another value in.\n\nText works like this too. `name.toUpperCase()` gives you a new text, and the old one stays.',
    },
    {
      kind: 'code',
      heading: 'Check the values first',
      language: 'java',
      code: `record Shirt(String colour, int cents) {
    Shirt {                       // no round brackets here
        colour = colour.strip();
        if (cents < 0) {
            cents = 0;
        }
    }
}

System.out.println(new Shirt(" red ", -5));   // Shirt[colour=red, cents=0]`,
      caption: 'This is a compact constructor. It works on the values that came in. After it, Java stores them in the fields by itself.',
    },
    {
      kind: 'text',
      heading: 'When only a few values are allowed',
      body: 'A shirt also has a size. You could use a `String`, but then every text fits: "small", "Small" or "smal". Nobody notices the mistake.\n\nAn [[enum]] is a type with a fixed list. If you write `Size.SMAL`, the program does not build.\n\nThe names in the list are written in capital letters.',
    },
    {
      kind: 'code',
      heading: 'A plain enum',
      language: 'java',
      code: `enum Colour { RED, GREEN, BLUE }

Colour mine = Colour.GREEN;          // the type, a dot, the value
System.out.println(mine);            // GREEN
System.out.println(mine == Colour.RED);   // false

for (Colour colour : Colour.values()) {
    System.out.println(colour);      // RED, then GREEN, then BLUE
}`,
      caption: 'The list is the whole enum. `Colour.values()` gives you an array with all of them, so a loop can go through it.',
    },
    {
      kind: 'text',
      heading: 'Each value can know something',
      body: 'A large shirt costs more than a small one. The extra price belongs to the size, so the size itself can hold it.\n\nFor that, you give the enum a field, a constructor and a method, just like a class. In the list, each name hands its value to the constructor: `LARGE(250)`.\n\nThe list comes first and ends with a semicolon. The rest follows.',
    },
    {
      kind: 'code',
      heading: 'An enum with a field',
      language: 'java',
      code: `enum Size {
    SMALL(0), MEDIUM(100), LARGE(250);   // the value for each one

    private final int extraCents;

    Size(int extraCents) {
        this.extraCents = extraCents;
    }

    int extraCents() {
        return extraCents;
    }
}

Size size = Size.LARGE;
System.out.println(size);                  // LARGE
System.out.println(size.extraCents());     // 250
System.out.println(Size.values().length);  // 3`,
      caption: 'Each name in the list is one object, made once by Java. That is why you never write new Size(...).',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Two handy things about enums',
      body: '`Size.values()` gives you the values in the order of the list. Its `length` tells you how many there are.\n\nThere is only one `LARGE` in the whole program. So for an enum, `size == Size.LARGE` is right and safe.',
    },
    {
      kind: 'code',
      heading: 'A switch that covers them all',
      language: 'java',
      code: `enum Size { SMALL, MEDIUM, LARGE }

Size size = Size.MEDIUM;
int perBox = switch (size) {
    case SMALL -> 20;
    case MEDIUM -> 15;
    case LARGE -> 10;
};
System.out.println(perBox);   // 15`,
      caption: 'This switch gives back a value, so it ends with a semicolon. You write SMALL here, without Size in front.',
    },
    {
      kind: 'pipeline',
      heading: 'The compiler remembers for you',
      intro: 'One day the shop adds a new size. Step through what happens.',
      stages: [
        { name: 'All sizes are covered', detail: 'There are three values and three cases. No default is needed, because nothing is left over.', view: 'SMALL    20\nMEDIUM   15\nLARGE    10' },
        { name: 'Somebody adds HUGE to the enum', detail: 'The switch is in another file. It is easy to forget.', view: 'SMALL    20\nMEDIUM   15\nLARGE    10\nHUGE     ?' },
        { name: 'The program does not build', detail: 'The message says: "the switch expression does not cover all possible input values". It names the line too.', view: 'error in Box.java' },
        { name: 'You add the missing case', detail: 'With a default, Java would have used that number for HUGE without a word. So leave default out here.', view: 'SMALL    20\nMEDIUM   15\nLARGE    10\nHUGE      5' },
      ],
    },
    {
      kind: 'text',
      heading: 'Which one do you need?',
      body: '- **Record**, when it is only data that belongs together: a shirt, an address, a point on a map.\n- **Enum**, when there is a fixed list that you know today: sizes, days of the week, traffic light colours.\n- **Normal class**, when the object changes over time and guards its rules, like a bank account.\n\nThey work well together. `record Shirt(Colour colour, Size size)` uses two enums as types.',
    },
    {
      kind: 'summary',
      points: [
        'Use a record for plain data. It takes one line. Java adds a constructor, accessors, equals and toString.',
        'Records never change. Make a new one, and keep it in a variable.',
        'Compare records with equals. Compare enum values with ==.',
        'An enum is a fixed list of values. Each value can have fields.',
        'A switch that gives back a value must cover every value of the enum.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Calling `shirt.cheaper(300);` and going on with `shirt`.', why: 'The method gives back a new record. The old one keeps its values.', fix: 'Store the result: `shirt = shirt.cheaper(300);`.' },
    { mistake: 'Writing `shirt.getCents()`.', why: 'Each record names its methods exactly like its values, without get.', fix: 'Write `shirt.cents()`.' },
    { mistake: 'Adding a `default` to every switch over an enum.', why: 'Then Java cannot warn you when a new value is missing.', fix: 'List all the values, and leave `default` out.' },
  ],
  realWorld: [
    'A web shop uses an enum for the state of an order: NEW, PAID, SENT, DELIVERED.',
    'Teams use records for data that travels between two programs, such as an address or a price.',
    'Java has an enum called `DayOfWeek`, with seven values from MONDAY to SUNDAY.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'first-record',
      title: 'Warm-Up: Tea and Cups',
      brief: 'Write a record in one line, add a value to an enum, and use both.',
      difficulty: 1,
      xp: 50,
      hints: [
        'The values of a record stand in the round brackets, with a comma: `record Tea(String name, int minutes) { }`.',
        'Add a comma after BIG, then the new name: `SMALL, BIG, HUGE`.',
        'After job 1, the record needs two values: `new Tea("Mint", 7)`. Without the 7, Java refuses to build.',
        'The method has the name of the value: `tea.minutes()`.',
      ],
      starter: [
        {
          name: 'Tea.java',
          source: `// 1. Add a second value: int minutes.
record Tea(String name) { }
`,
        },
        {
          name: 'Cup.java',
          source: `// 2. Add a third value: HUGE.
enum Cup { SMALL, BIG }
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // 3. Give this tea 7 minutes.
        Tea tea = new Tea("Mint");
        System.out.println(tea);

        // 4. Print only the minutes, like this:
        //    Wait: 7

        System.out.println("Kinds of cups: " + Cup.values().length);
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Tea.java',
          source: `// 1. Add a second value: int minutes.
record Tea(String name, int minutes) { }
`,
        },
        {
          name: 'Cup.java',
          source: `// 2. Add a third value: HUGE.
enum Cup { SMALL, BIG, HUGE }
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // 3. Give this tea 7 minutes.
        Tea tea = new Tea("Mint", 7);
        System.out.println(tea);

        // 4. Print only the minutes, like this:
        //    Wait: 7
        System.out.println("Wait: " + tea.minutes());

        System.out.println("Kinds of cups: " + Cup.values().length);
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'A Tea has a name and minutes, in this order', assert: 'Check.same("Tea[name=Black, minutes=4]", String.valueOf(new Tea("Black", 4)))' },
        { id: 't2', description: 'The cups are SMALL, BIG and HUGE', assert: 'Check.same("[SMALL, BIG, HUGE]", Arrays.toString(Cup.values()))' },
        { id: 't3', description: 'The first line is Tea[name=Mint, minutes=7]', assert: 'Check.same("Tea[name=Mint, minutes=7]", Check.run("Main").lines().findFirst().orElse("(nothing)"))' },
        { id: 't4', description: 'The program prints Wait: 7', assert: printsLine('Wait:', 'Wait: 7') },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'parcels',
      title: 'The Parcel Counter',
      brief: 'A post office works out what a parcel costs and how long it takes. The zone sets the first part of the price. Finish the enum, the record and the switch.',
      difficulty: 3,
      xp: 130,
      hints: [
        'Add the new zone to the list with a comma: `COUNTRY(6), ABROAD(15);`.',
        'The compact constructor is `Parcel { ... }`. Inside, you can write `kilos = 1;`.',
        'The price is `zone.euros() + 2 * kilos`.',
        'For the changed copy, give back `new Parcel(...)` with the new name and the old other values.',
        '`return switch (zone) { case CITY -> 1; ... };` gives back the number of days.',
      ],
      starter: [
        {
          name: 'Zone.java',
          source: `enum Zone {
    // 1. Add a third zone, ABROAD. It costs 15 euros.
    CITY(4), COUNTRY(6);

    private final int euros;

    Zone(int euros) {
        this.euros = euros;
    }

    int euros() {
        return euros;
    }
}
`,
        },
        {
          name: 'Parcel.java',
          source: `// 2. Add a third value at the end: zone, of the type Zone.
record Parcel(String to, int kilos) {
    // 3. Add a compact constructor: below 1 kilo, kilos becomes 1.

    // 4. The price is the euros of the zone, plus 2 euros for each kilo.
    int price() {
        return 0;
    }

    // 5. Give back a new parcel for another person.
    //    Kilos and zone stay the same.
    Parcel sendTo(String person) {
        return this;
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    // 6. Use a switch: CITY takes 1 day, COUNTRY 2 and ABROAD 7.
    static int days(Zone zone) {
        return 0;
    }

    public static void main(String[] args) {
        System.out.println("City: " + days(Zone.CITY) + " day");

        // 7. Make a parcel for Mia: 3 kilos, ABROAD. Print its price.
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Zone.java',
          source: `enum Zone {
    // 1. Add a third zone, ABROAD. It costs 15 euros.
    CITY(4), COUNTRY(6), ABROAD(15);

    private final int euros;

    Zone(int euros) {
        this.euros = euros;
    }

    int euros() {
        return euros;
    }
}
`,
        },
        {
          name: 'Parcel.java',
          source: `// 2. Add a third value at the end: zone, of the type Zone.
record Parcel(String to, int kilos, Zone zone) {
    // 3. Add a compact constructor: below 1 kilo, kilos becomes 1.
    Parcel {
        if (kilos < 1) {
            kilos = 1;
        }
    }

    // 4. The price is the euros of the zone, plus 2 euros for each kilo.
    int price() {
        return zone.euros() + 2 * kilos;
    }

    // 5. Give back a new parcel for another person.
    //    Kilos and zone stay the same.
    Parcel sendTo(String person) {
        return new Parcel(person, kilos, zone);
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    // 6. Use a switch: CITY takes 1 day, COUNTRY 2 and ABROAD 7.
    static int days(Zone zone) {
        return switch (zone) {
            case CITY -> 1;
            case COUNTRY -> 2;
            case ABROAD -> 7;
        };
    }

    public static void main(String[] args) {
        System.out.println("City: " + days(Zone.CITY) + " day");

        // 7. Make a parcel for Mia: 3 kilos, ABROAD. Print its price.
        Parcel parcel = new Parcel("Mia", 3, Zone.ABROAD);
        System.out.println(parcel.price());
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'There are three zones, and ABROAD costs 15 euros', assert: 'Check.same("3 zones, 15", Zone.values().length + " zones, " + Zone.ABROAD.euros())' },
        { id: 't2', description: 'A parcel has a person, kilos and a zone, in this order', assert: 'Check.same("Parcel[to=Ben, kilos=5, zone=CITY]", String.valueOf(new Parcel("Ben", 5, Zone.CITY)))' },
        { id: 't3', description: 'A parcel of 0 kilos or less counts as 1 kilo', assert: 'Check.same("1 and 1 and 2", new Parcel("Ben", 0, Zone.CITY).kilos() + " and " + new Parcel("Ben", -4, Zone.CITY).kilos() + " and " + new Parcel("Ben", 2, Zone.CITY).kilos())' },
        { id: 't4', description: 'The price is the zone plus 2 euros a kilo: 5 kilos in the COUNTRY zone cost 16', assert: 'Check.same("16 and 6", new Parcel("Ben", 5, Zone.COUNTRY).price() + " and " + new Parcel("Ben", 1, Zone.CITY).price())' },
        { id: 't5', description: 'sendTo gives back a parcel for the new person, and the old parcel stays the same', assert: '{ Parcel p = new Parcel("Ben", 5, Zone.COUNTRY); Parcel q = p.sendTo("Lena"); return Check.same(new Parcel("Lena", 5, Zone.COUNTRY), q) && Check.same("Ben", p.to()); }' },
        { id: 't6', description: 'days uses a switch, and gives 1, 2 and 7', assert: '{ String all = ""; for (Zone z : Zone.values()) all += Main.days(z) + " "; return Check.same("1 2 7", all.strip()) && Check.same("a switch in Main.java", Check.source("Main.java").contains("switch") ? "a switch in Main.java" : "no switch in Main.java"); }' },
        { id: 't7', description: 'The program prints the price of the parcel for Mia, 21, in its last line', assert: '{ String out = Check.run("Main"); String last = out.lines().reduce("", (a, b) -> b); return Check.same("City: 1 day", out.lines().findFirst().orElse("(nothing)")) && Check.same("a last line with 21", out.lines().count() < 2 ? "only one line" : last.contains("21") ? "a last line with 21" : last); }' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'robot-cleaner',
      title: 'Bug Hunt: The Robot That Stands Still',
      brief: 'A robot cleaner should drive two steps right and one step down, to its charger. But it never moves. Fix that, and you will see that it does not notice the charger either. Find both mistakes in Main.java.',
      difficulty: 3,
      xp: 130,
      hints: [
        'Look at Position.java. Does `step` change the position, or does it give back a new one?',
        'In `walk`, store what `step` gives back.',
        'The robot and the charger are two objects with the same values. Which way of comparing do you need?',
      ],
      starter: [{
        name: 'Main.java',
        source: `public class Main {
    // Where is the robot after all these steps?
    static Position walk(Position start, Direction[] steps) {
        Position now = start;
        for (Direction direction : steps) {
            now.step(direction);
        }
        return now;
    }

    static boolean isCharging(Position robot, Position charger) {
        return robot == charger;
    }

    public static void main(String[] args) {
        Direction[] steps = { Direction.RIGHT, Direction.RIGHT, Direction.DOWN };
        Position robot = walk(new Position(0, 0), steps);
        Position charger = new Position(1, 2);
        System.out.println(robot);
        System.out.println("Charging: " + isCharging(robot, charger));
    }
}
`,
      }],
      solution: [{
        name: 'Main.java',
        source: `public class Main {
    // Where is the robot after all these steps?
    static Position walk(Position start, Direction[] steps) {
        Position now = start;
        for (Direction direction : steps) {
            now = now.step(direction);
        }
        return now;
    }

    static boolean isCharging(Position robot, Position charger) {
        return robot.equals(charger);
    }

    public static void main(String[] args) {
        Direction[] steps = { Direction.RIGHT, Direction.RIGHT, Direction.DOWN };
        Position robot = walk(new Position(0, 0), steps);
        Position charger = new Position(1, 2);
        System.out.println(robot);
        System.out.println("Charging: " + isCharging(robot, charger));
    }
}
`,
      }],
      support: [
        {
          name: 'Position.java',
          source: `record Position(int row, int column) {
    // The position one step further.
    Position step(Direction direction) {
        return new Position(row + direction.rows(), column + direction.columns());
    }
}
`,
        },
        {
          name: 'Direction.java',
          source: `enum Direction {
    UP(-1, 0), DOWN(1, 0), LEFT(0, -1), RIGHT(0, 1);

    private final int rows;
    private final int columns;

    Direction(int rows, int columns) {
        this.rows = rows;
        this.columns = columns;
    }

    int rows() {
        return rows;
    }

    int columns() {
        return columns;
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'From row 5, column 5, the steps UP, UP, LEFT lead to row 3, column 4', assert: 'Check.same(new Position(3, 4), Main.walk(new Position(5, 5), new Direction[] { Direction.UP, Direction.UP, Direction.LEFT }))' },
        { id: 't2', description: 'With no steps, the robot stays where it is', assert: 'Check.same(new Position(2, 7), Main.walk(new Position(2, 7), new Direction[0]))' },
        { id: 't3', description: 'The robot charges when it stands on the same row and column as the charger', assert: 'Check.same("charging: true", "charging: " + Main.isCharging(new Position(300, 4), new Position(300, 4)))' },
        { id: 't4', description: 'It does not charge next to the charger', assert: 'Check.same("charging: false and false", "charging: " + Main.isCharging(new Position(3, 4), new Position(3, 5)) + " and " + Main.isCharging(new Position(3, 4), new Position(4, 4)))' },
        { id: 't5', description: 'The program prints row 1, column 2, and Charging: true', assert: 'Check.same("Position[row=1, column=2]\\nCharging: true", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'There were two mistakes, and both are typical for records:\n\n- `now.step(direction);` made a new position and threw it away. Records never change, so you must store the result: `now = now.step(direction);`.\n- `robot == charger` asked whether they are one object. They are two objects with equal values, so `equals` is the right question.',
    },
    {
      kind: 'match',
      id: 'which-kind',
      title: 'Record, Enum or Class?',
      brief: 'You plan a program for a cinema. Pick the best fit for each thing.',
      difficulty: 2,
      xp: 60,
      hints: ['A fixed list that you know today is an enum.', 'Does it change over time, with rules to keep? Then it is a normal class.'],
      targets: [
        { id: 'enum', label: 'enum', detail: 'A fixed list of values' },
        { id: 'record', label: 'record', detail: 'Plain data that never changes' },
        { id: 'class', label: 'class', detail: 'Changes over time and keeps rules' },
      ],
      cards: [
        { id: 'c1', label: 'The place of a seat: row 4, number 12', targetId: 'record', wrongFeedback: 'Two numbers that belong together and stay the same are plain data.' },
        { id: 'c2', label: 'The day of the week', targetId: 'enum', wrongFeedback: 'There are exactly seven, and everybody knows them.' },
        { id: 'c3', label: 'A gift card that people pay with until it is empty', targetId: 'class', wrongFeedback: 'The money on it changes, and it must never go below zero.' },
        { id: 'c4', label: 'The age limit of a film: ALL, TWELVE or EIGHTEEN', targetId: 'enum', wrongFeedback: 'You pick one from a short list, and nothing else is allowed.' },
        { id: 'c5', label: 'A film with its title and its length', targetId: 'record', wrongFeedback: 'The title and the length are only data, and they do not change.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Fixed for Good',
      brief: 'Predict what records and enums do.',
      difficulty: 3,
      xp: 90,
      hints: ['Records never change. A method can only give back a new one.', 'Ask whether == or equals is used.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `record Seat(int row, int number) { }

Seat a = new Seat(4, 12);
Seat b = new Seat(4, 12);
System.out.println((a == b) + " " + a.equals(b));`,
          options: [
            { id: 'a', text: 'true true', feedback: '`new` ran twice, so there are two objects. == notices that.' },
            { id: 'b', text: 'false true' },
            { id: 'c', text: 'false false', feedback: 'Every record compares its values in equals, and they are the same.' },
          ],
          correct: ['b'], explanation: 'They are two objects with the same values.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `record Score(int points) {
    Score add(int more) {
        return new Score(points + more);
    }
}

Score score = new Score(10);
score.add(5);
score = score.add(2);
System.out.println(score.points());`,
          accept: ['12'], explanation: 'The result of the first call is lost. The second one adds 2 to the old 10, and is stored.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `enum Light { RED, YELLOW, GREEN }

Light light = Light.YELLOW;
int seconds = switch (light) {
    case RED -> 30;
    case YELLOW -> 3;
    case GREEN -> 25;
};
System.out.println(light + " " + seconds);`,
          accept: ['YELLOW 3'], explanation: 'An enum value prints as its name. The switch picks the case for YELLOW.',
        },
        {
          id: 'q4', type: 'choice', style: 'code-reading', prompt: 'Why does the last line not build?', codeLanguage: 'java',
          code: `record Film(String title, int minutes) { }

Film film = new Film("Rain", 90);
film.minutes = 95;`,
          options: [
            { id: 'a', text: 'The values of a record cannot change' },
            { id: 'b', text: 'It must be `film.minutes() = 95`', feedback: 'You cannot put a value into a method call. The method only reads.' },
            { id: 'c', text: 'It must be `film.setMinutes(95)`', feedback: 'The record has no such method, because its values never change.' },
          ],
          correct: ['a'], explanation: 'Make a new one instead: `new Film(film.title(), 95)`.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'You add a value to an enum. A switch in another file gives back a value for each case, and has no default. What happens?',
          options: [
            { id: 'a', text: 'The switch gives back 0 for the new value', feedback: 'Java does not make up a value.' },
            { id: 'b', text: 'Nothing, until a user picks the new value', feedback: 'Java finds this earlier, when it builds.' },
            { id: 'c', text: 'The program does not build until you add the case' },
          ],
          correct: ['c'], explanation: 'Such a switch must cover every value. So the compiler shows you each place you forgot.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'An order is NEW, PAID or SENT. Why is an enum better here than a `String`?',
          options: [
            { id: 'a', text: 'A String cannot hold a word in capital letters', feedback: 'It can hold any text. That is the problem.' },
            { id: 'b', text: 'An enum can be changed while the program runs', feedback: 'The list is fixed when you build the program.' },
            { id: 'c', text: 'An enum takes less typing', feedback: 'That is not the point, and often it is not even true.' },
            { id: 'd', text: 'A wrong value such as PAYED does not build' },
          ],
          correct: ['d'], explanation: 'With a String, every spelling mistake is a valid value. An enum allows only its own list.',
        },
      ],
    },
  ],
  masteryRequires: ['parcels', 'quiz'],
};

export const javaObjectsLessons: Record<string, Lesson> = {
  'java.classes': classes,
  'java.constructors': constructors,
  'java.interfaces': interfaces,
  'java.inheritance': inheritance,
  'java.records-enums': recordsEnums,
};
