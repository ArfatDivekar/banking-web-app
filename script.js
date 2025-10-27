'use strict';

/////////////////////////////////////////////////
/////////////////////////////////////////////////
// BANKIST APP

/////////////////////////////////////////////////
// Data

// DIFFERENT DATA! Contains movement dates, currency and locale

const account1 = {
  owner: 'Arfat Divekar',
  movements: [200, 455.23, -306.5, 25000, -642.21, -133.9, 79.97, 1300],
  interestRate: 1.2, // %
  pin: 1111,

  movementsDates: [
    '2023-11-18T21:31:17.178Z',
    '2023-12-23T07:42:02.383Z',
    '2024-01-28T09:15:04.904Z',
    '2024-04-01T10:17:24.185Z',
    '2024-05-08T14:11:59.604Z',
    '2024-08-27T17:01:17.194Z',
    '2024-09-01T23:36:17.929Z',
    '2024-09-02T10:51:36.790Z',
  ],
  currency: 'INR',
  locale: 'en-US', // de-DE
};

const account2 = {
  owner: 'Alex Shoot',
  movements: [5000, 3400, -150, -790, -3210, -1000, 8500, -30],
  interestRate: 1.5,
  pin: 2222,

  movementsDates: [
    '2023-11-01T13:15:33.035Z',
    '2023-11-30T09:48:16.867Z',
    '2023-12-25T06:04:23.907Z',
    '2024-01-25T14:18:46.235Z',
    '2024-02-05T16:33:06.386Z',
    '2024-04-10T14:43:26.374Z',
    '2024-06-25T18:49:59.371Z',
    '2024-07-26T12:01:20.894Z',
  ],
  currency: 'AED',
  locale: 'en-UK',
};

const accounts = [account1, account2];

// Elements
const labelWelcome = document.querySelector('.welcome');
const labelDate = document.querySelector('.date');
const labelBalance = document.querySelector('.balance__value');
const labelSumIn = document.querySelector('.summary__value--in');
const labelSumOut = document.querySelector('.summary__value--out');
const labelSumInterest = document.querySelector('.summary__value--interest');
const labelTimer = document.querySelector('.timer');

const containerApp = document.querySelector('.app');
const containerMovements = document.querySelector('.movements');

const btnLogin = document.querySelector('.login__btn');
const btnTransfer = document.querySelector('.form__btn--transfer');
const btnLoan = document.querySelector('.form__btn--loan');
const btnClose = document.querySelector('.form__btn--close');
const btnSort = document.querySelector('.btn--sort');

const inputLoginUsername = document.querySelector('.login__input--user');
const inputLoginPin = document.querySelector('.login__input--pin');
const inputTransferTo = document.querySelector('.form__input--to');
const inputTransferAmount = document.querySelector('.form__input--amount');
const inputLoanAmount = document.querySelector('.form__input--loan-amount');
const inputCloseUsername = document.querySelector('.form__input--user');
const inputClosePin = document.querySelector('.form__input--pin');

////////////////////////////////////////////////////////
//FUNCTIONS

const formatMovementDate = function (date, locale) {
  const calcDaysPassed = (date1, date2) =>
    Math.round(Math.abs(date2 - date1) / (1000 * 60 * 60 * 24));

  const daysPassed = calcDaysPassed(new Date(), date);
  console.log(daysPassed);
  // console.log(date);

  if (daysPassed === 0) return 'Today';
  if (daysPassed === 1) return 'Yesterday';
  if (daysPassed <= 7) return `${daysPassed} days ago`;
  // else {
  //   const day = `${date.getDate()}`.padStart(2, 0);
  //   const month = `${date.getMonth() + 1}`.padStart(2, 0);
  //   const year = date.getFullYear();
  //   return `${day}/${month}/${year}`;
  // }
  return new Intl.DateTimeFormat(locale).format(date);
};

const formatCurrency = function (value, locale, currency) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
  }).format(value);
};
const displayMovements = function (acc, sort = false) {
  containerMovements.innerHTML = '';

  const movs = sort
    ? acc.movements.slice().sort((a, b) => a - b)
    : acc.movements;

  movs.forEach(function (mov, i) {
    const type = mov > 0 ? 'deposit' : 'withdrawal';

    const date = new Date(acc.movementsDates[i]);
    const displayDate = formatMovementDate(date, acc.locale);

    const formattedMov = formatCurrency(mov, acc.locale, acc.currency);

    const html = `
      <div class="movements__row">
        <div class="movements__type movements__type--${type}">${
      i + 1
    } ${type}</div>
        <div class="movements__date">${displayDate}</div>
        <div class="movements__value">${formattedMov}</div>
      </div>`;

    containerMovements.insertAdjacentHTML('afterbegin', html);
  });
};

//BALANCE FUNCTION
const calcDisplayBalance = function (acc) {
  acc.balance = acc.movements.reduce((acc, mov) => acc + mov, 0);
  labelBalance.textContent = formatCurrency(
    acc.balance,
    acc.locale,
    acc.currency
  );
};

// IN OUT BALANCE FUNCTION
const calcDisplaySummary = function (acc) {
  const incomes = acc.movements
    .filter(mov => mov > 0)
    .reduce((acc, mov) => acc + mov, 0);
  labelSumIn.textContent = formatCurrency(incomes, acc.locale, acc.currency);

  const outBalance = acc.movements
    .filter(mov => mov < 0)
    .reduce((acc, mov) => acc + mov, 0);
  labelSumOut.textContent = formatCurrency(
    Math.abs(outBalance),
    acc.locale,
    acc.currency
  );

  const interest = acc.movements
    .filter(mov => mov > 0)
    .map(deposits => (deposits * acc.interestRate) / 100)
    .filter(int => {
      return int >= 1;
    })
    .reduce((acc, int) => acc + int, 0);
  labelSumInterest.textContent = formatCurrency(
    interest,
    acc.locale,
    acc.currency
  );
};

const createUsernames = function (accs) {
  accs.forEach(function (acc) {
    acc.username = acc.owner
      .toLowerCase()
      .split(' ')
      .map(name => name[0])
      .join('');
  });
};
createUsernames(accounts);
// console.log(accounts);

const updateUI = function (acc) {
  //Display movements i.e transacions history
  displayMovements(acc);

  //Display balance
  calcDisplayBalance(acc);

  //Display summary
  calcDisplaySummary(acc);
};

const startLogOutTimer = function () {
  const tick = function () {
    const min = String(Math.trunc(time / 60)).padStart(2, 0);
    const sec = String(time % 60).padStart(2, 0);
    //In each call print the remaining time to the UI
    labelTimer.textContent = `${min}:${sec}`;

    //When 0 seconds stop timer and logout the user
    if (time === 0) {
      clearInterval(timer);

      //Display UI and message
      labelWelcome.textContent = 'Log in to get started';
      containerApp.style.opacity = 0;
    }
    //Decrease 1s
    time--;
  };
  //Set time to 5 minutes
  let time = 120;

  //Call the time every second
  tick();
  const timer = setInterval(tick, 1000);
  return timer;
};
///////////////////////////////////////////////////////
//EVENT HANDLER

let currentAccount, timer;

//FAKE ALWAYS LOGGED IN
// currentAccount = account1;
// updateUI(currentAccount);
// containerApp.style.opacity = 100;

btnLogin.addEventListener('click', function (e) {
  //Prevents form from submitting
  e.preventDefault();

  currentAccount = accounts.find(
    acc => acc.username === inputLoginUsername.value
  );
  console.log(currentAccount);

  if (currentAccount?.pin === Number(inputLoginPin.value)) {
    //Display UI and message
    labelWelcome.textContent = `Welcome back ${
      currentAccount.owner.split(' ')[0]
    }`;
    containerApp.style.opacity = 100;

    //Creating current date and time
    // const now = new Date();
    // const day = `${now.getDate()}`.padStart(2, 0);
    // const month = `${now.getMonth() + 1}`.padStart(2, 0);
    // const year = now.getFullYear();
    // const hour = `${now.getHours()}`.padStart(2, 0);
    // const minutes = `${now.getMinutes()}`.padStart(2, 0);
    // labelDate.textContent = `${day}/${month}/${year}, ${hour}:${minutes}`;

    //Creating current date and time according to users location (generating internationally)
    const now = new Date();
    const options = {
      hour: 'numeric',
      minute: 'numeric',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      weekday: 'long',
    };

    // const locale = navigator.language;
    // console.log(locale);
    labelDate.textContent = new Intl.DateTimeFormat(
      currentAccount.locale,
      options
    ).format(now);

    //Clearing inputs
    inputLoginUsername.value = inputLoginPin.value = '';
    inputLoginPin.blur();

    //Timer
    if (timer) clearInterval(timer);
    timer = startLogOutTimer();

    updateUI(currentAccount);
  }
  // else {
  //   labelWelcome.textContent = alert('Please check your credentials');

  //   //Clearing inputs
  //   inputLoginUsername.value = inputLoginPin.value = '';
  //   inputLoginPin.blur();
  // }
});

//Transfering money function
btnTransfer.addEventListener('click', function (e) {
  e.preventDefault();

  const amount = Number(inputTransferAmount.value);
  const receiverAcc = accounts.find(
    acc => acc.username === inputTransferTo.value
  );

  //Clearing inputs
  inputTransferTo.value = inputTransferAmount.value = '';
  inputTransferAmount.blur();

  if (
    amount > 0 &&
    receiverAcc &&
    currentAccount.balance >= amount &&
    receiverAcc?.username !== currentAccount.username
  ) {
    currentAccount.movements.push(-amount);
    receiverAcc.movements.push(amount);

    //Add dates for transfering money
    currentAccount.movementsDates.push(new Date().toISOString());
    receiverAcc.movementsDates.push(new Date().toISOString());

    updateUI(currentAccount);
  } else {
    alert(`Please check the reciever name and the amount`);
  }

  //Reset the timer
  clearInterval(timer);
  timer = startLogOutTimer();
});

//Requesting a loan
btnLoan.addEventListener('click', function (e) {
  e.preventDefault();

  const amount = Math.floor(inputLoanAmount.value);

  if (amount > 0 && currentAccount.movements.some(mov => mov >= amount * 0.1)) {
    setTimeout(function () {
      //Add loan to the account
      currentAccount.movements.push(amount);

      //Add dates for loan
      currentAccount.movementsDates.push(new Date().toISOString());

      //Update UI
      updateUI(currentAccount);
    }, 3000);

    //Clearing inputs
    inputLoanAmount.value = '';
    inputLoanAmount.blur();
  }

  //Reset the timer
  clearInterval(timer);
  timer = startLogOutTimer();
});

//Closing or deleting an account
btnClose.addEventListener('click', function (e) {
  e.preventDefault();

  if (
    inputCloseUsername.value === currentAccount.username &&
    Number(inputClosePin.value) === currentAccount.pin
  ) {
    const index = accounts.findIndex(
      acc => acc.username === currentAccount.username
    );
    console.log(index);

    //Delete account
    accounts.splice(index, 1);

    //Hide UI
    containerApp.style.opacity = 0;
  }
  //Clearing inputs
  inputCloseUsername.value = inputClosePin.value = '';
  inputClosePin.blur();
});

//SORTING BTN
let sorted = false;
btnSort.addEventListener('click', function (e) {
  e.preventDefault();
  displayMovements(currentAccount, !sorted);
  sorted = !sorted;
});

/////////////////////////////////////////////////
/////////////////////////////////////////////////
// LECTURES

/*
//Conversion
console.log(Number('21'));
console.log(+'21');

//Parsing
console.log(Number.parseInt('30sdgf56')); //Javascript checks for numbers even if the string contains alphabets
console.log(Number.parseInt('ga21')); //For this to work string must start with number

console.log(Number.parseInt('2.5rem')); //Also works with parseFloat

//Used when need to check if value is Not a number (NaN)
console.log(Number.isNaN(21));
console.log(Number.isNaN('21'));
console.log(Number.isNaN(+'21ga'));
console.log(Number.isNaN(21 / 0));

//Used when need to check if value is a number
console.log(Number.isFinite(21));
console.log(Number.isFinite('21'));
console.log(Number.isFinite(+'21ga'));
console.log(Number.isFinite(21 / 0));

//Used when need to check if value is a integer
console.log(Number.isInteger(21));
console.log(Number.isInteger('21'));
console.log(Number.isInteger(+'21ga'));
console.log(Number.isInteger(21 / 0));

//Math functions
console.log(Math.sqrt(25));
console.log(21 ** (1 / 2));

console.log(Math.max(1, 5, 88, 69, 102, 215, 45, 21, 5));
console.log(Math.max(1, 5, 88, 69, 102, '215', 45, 21, 5));
console.log(Math.max(1, 5, 88, 69, 102, '215px', 45, 21, 5));

console.log(Math.min(1, 5, 88, 69, 102, 215, 45, 21, 5));

console.log(Math.PI * Number.parseFloat('5px') * 2);

console.log(Math.trunc(Math.random() * 6 + 1));
console.log(Math.round(Math.random() * 6));

//Rounding integers positively
console.log(Math.trunc(21.5)); //Removes the decimal and make it a whole number

console.log(Math.round(21.4)); //Removes the decimal and takes the closest number and makes it whole number // 21
console.log(Math.round(21.8)); //Removes the decimal and takes the closest number and makes it whole number //22

console.log(Math.ceil(5.1)); //Removes the decimal and makes the number whole. IF 5 then it will make it 6
console.log(Math.ceil(5.8)); //Removes the decimal and makes the number whole. IF 5.1 then it will make it 6

console.log(Math.floor(5.1)); //Removes the decimal and keeps the same number
console.log(Math.floor(5.8)); //Removes the decimal and keeps the same number

//Rounding integers negatively
console.log(Math.trunc(-21.5)); //Removes the decimal and make it a whole number

console.log(Math.round(-21.4)); //Removes the decimal and takes the closest number and makes it whole number // -21
console.log(Math.round(-21.8)); //Removes the decimal and takes the closest number and makes it whole number //-22

console.log(Math.ceil(-5.1)); //Removes the decimal and makes the number whole. IF 5 then it will make it -5
console.log(Math.ceil(-5.8)); //Removes the decimal and makes the number whole. IF 5.1 then it will make it -5

console.log(Math.floor(-5.1)); //Removes the decimal and adds to the number
console.log(Math.floor(-5.8)); //Removes the decimal and adds to the number

//Rounding decimals
console.log((5.21).toFixed(0));
console.log((5.2).toFixed(4));
console.log((5.219).toFixed(1));
console.log(+(5.21).toFixed(0));

//Remainder
console.log(3 % 3);
//     1
//   3)¯¯3¯¯
//     - 3
//     ¯¯0¯¯  <== This is the Remainder

console.log(8 % 3);
//     2
//   3)¯¯8¯¯
//     - 6
//     ¯¯2¯¯  <== This is the Remainder

labelBalance.addEventListener('click', function () {
  [...document.querySelectorAll('.movements__row')].forEach(function (rows, i) {
    if (i % 2 === 0) rows.style.backgroundColor = 'orangered';
    if (i % 3 === 0) rows.style.backgroundColor = 'blue';
  });
});

//BigInt
console.log(514121496512498541165464416542n);
console.log(Number.MAX_SAFE_INTEGER);

//DATE AND TIME
const now = new Date();
console.log(now);
console.log(new Date('Sep 21 2002 21:53:40'));
console.log(new Date('Feb 05 1992 2024 21:53:40'));

console.log(new Date(account1.movementsDates[0]));
console.log(new Date(1992, 1, 5, 15, 23, 30));
console.log(new Date(1992, 1, 5));

console.log(new Date(0));
console.log(new Date(3 * 24 * 60 * 60 * 1000));
*/

// const birthdate = new Date(1992, 1, 5, 15, 23);
// console.log(birthdate);
// console.log(birthdate.getFullYear());
// console.log(birthdate.getMonth());
// console.log(birthdate.getDate());
// console.log(birthdate.getDay());
// console.log(birthdate.getHours());
// console.log(birthdate.getMinutes());
// console.log(birthdate.getSeconds());
// console.log(birthdate.getTime());
// console.log(birthdate.getMilliseconds());
// console.log(birthdate.toISOString());

// console.log(new Date(697283580000));
// console.log(Date.now());
// const future = new Date(1992, 1, 5, 15, 23);
// console.log(+future);

// const calcDaysPassed = (date1, date2) =>
//   Math.abs(date2 - date1) / (1000 * 60 * 60 * 24);
// const days1 = calcDaysPassed(new Date(2024, 8, 12), new Date(2024, 8, 12));
// console.log(days1);

// const num = 6554562121.124;
// const options = {
//   style: 'currency',
//   unit: 'mile-per-hour',
//   currency: 'INR',
// };
// console.log('US:   ', new Intl.NumberFormat('en-US', options).format(num));
// console.log('IN:   ', new Intl.NumberFormat('mr-IN', options).format(num));
// console.log('UK:   ', new Intl.NumberFormat('en-UK', options).format(num));
// console.log('Dubai:', new Intl.NumberFormat('ar-AE', options).format(num));
// console.log(
//   navigator.language,
//   new Intl.NumberFormat(navigator.language, options).format(num)
// );

///////////////////////////////////////
// Timers

// setTimeout
// const ingredients = ['olives', 'spinach'];
// const pizzaTimer = setTimeout(
//   (ing1, ing2) => console.log(`Here is your pizza with ${ing1} and ${ing2} 🍕`),
//   3000,
//   ...ingredients
// );
// console.log('Waiting...');

// if (ingredients.includes('spinach')) clearTimeout(pizzaTimer);

//setInterval
// setInterval(function () {
//   const now = new Date();
//   console.log(now);
// }, 1000);
