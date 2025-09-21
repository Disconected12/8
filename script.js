// ================== DATA ==================
const combosData = [
  {id:1, name:"Pizza Margherita", price:8.5, image:"https://images.unsplash.com/photo-1601924579440-0a4b5a2a7d8b?auto=format&fit=crop&w=400&q=80"},
  {id:2, name:"Cheese Burger", price:6.5, image:"https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=400&q=80"},
  {id:3, name:"Pasta Carbonara", price:7.5, image:"https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=400&q=80"},
  {id:4, name:"Fresh Salad", price:5, image:"https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80"},
  {id:5, name:"Sushi Set", price:12, image:"https://images.unsplash.com/photo-1544378730-8b5104b87d44?auto=format&fit=crop&w=400&q=80"},
  {id:6, name:"Fried Chicken", price:9, image:"https://images.unsplash.com/photo-1625941369474-f56c56f4a3b2?auto=format&fit=crop&w=400&q=80"}
];

// ================== HOME PAGE ==================
if(document.getElementById("sale-combos")){
  const saleCombosContainer = document.getElementById('sale-combos');
  const countdownElem = document.getElementById('countdown');
  let countdownSeconds = 30;

  function getRandomCombos(arr, n) {
    const shuffled = arr.slice().sort(() => 0.5 - Math.random());
    return shuffled.slice(0, n);
  }

  function renderSaleCombos() {
    const saleCombos = getRandomCombos(combosData, 3);
    saleCombosContainer.innerHTML = '';
    saleCombos.forEach(combo => {
      const div = document.createElement('div');
      div.classList.add('sale-combo-item');
      div.innerHTML = `<img src="${combo.image}" alt="${combo.name}">
        <div class="combo-label">${combo.name} - $${combo.price}</div>`;
      div.addEventListener('click', () => {
        window.location.href = "menu.html?select=" + combo.id;
      });
      saleCombosContainer.appendChild(div);
    });
  }
  renderSaleCombos();

  function startCountdown() {
    countdownElem.textContent = "00:" + countdownSeconds;
    const timer = setInterval(() => {
      countdownSeconds--;
      countdownElem.textContent = "00:" + (countdownSeconds<10?"0":"") + countdownSeconds;
      if(countdownSeconds<=0){
        clearInterval(timer);
        window.location.href = "menu.html";
      }
    },1000);
  }
  startCountdown();
}

// ================== MENU PAGE ==================
if(document.getElementById("menu-list")){
  const menuList = document.getElementById('menu-list');
  const cartItems = document.getElementById('cart-items');
  const orderBtn = document.getElementById('order-btn');
  let cart = [];

  // --- Render menu ---
  function renderMenu() {
    menuList.innerHTML = '';
    combosData.forEach(combo => {
      const div = document.createElement('div');
      div.classList.add('combo-item');
      div.innerHTML = `
        <img src="${combo.image}" alt="${combo.name}">
        <div class="combo-info">
          <h3>${combo.name}</h3>
          <div class="price">$${combo.price.toFixed(2)}</div>
          <div class="qty-control">
            <button class="qty-btn minus">-</button>
            <input type="text" value="1" class="qty-number" readonly>
            <button class="qty-btn plus">+</button>
          </div>
          <button class="add-btn">Add to Cart</button>
        </div>
      `;
      const qtyNumber = div.querySelector(".qty-number");
      div.querySelector(".minus").addEventListener("click", ()=>{
        let val = parseInt(qtyNumber.value);
        if(val>1) qtyNumber.value = val-1;
      });
      div.querySelector(".plus").addEventListener("click", ()=>{
        let val = parseInt(qtyNumber.value);
        qtyNumber.value = val+1;
      });
      div.querySelector(".add-btn").addEventListener("click", () => {
        const qty = parseInt(qtyNumber.value) || 1;
        for(let i=0;i<qty;i++){
          cart.push({combo: combo, note:""});
        }
        updateCart();
      });
      menuList.appendChild(div);
    });
  }

  // --- Render delivery/pickup options ---
  function renderDeliveryOptions(container){
    container.innerHTML = `
      <div class="delivery-options">
        <label><input type="radio" name="service" value="dinein" checked> Dine-in</label>
        <label><input type="radio" name="service" value="pickup"> Take Away</label>
        <div id="pickup-fields" style="display:none;">
          <input type="text" id="pickup-phone" placeholder="Enter your phone number (call 30 min before pickup)">
        </div>
        <label><input type="radio" name="service" value="delivery"> Delivery</label>
        <div id="delivery-fields" style="display:none;">
          <input type="text" id="delivery-phone" placeholder="Enter your phone number">
          <input type="text" id="delivery-address" placeholder="Enter delivery address">
        </div>
      </div>
    `;
    const radios = container.querySelectorAll('input[name="service"]');
    radios.forEach(r=>{
      r.addEventListener("change", ()=>{
        document.getElementById("pickup-fields").style.display = r.value==="pickup" ? "block" : "none";
        document.getElementById("delivery-fields").style.display = r.value==="delivery" ? "block" : "none";
      });
    });
  }

  // --- Render cart ---
  function updateCart(){
    if(cart.length===0){
      cartItems.textContent = "No items selected.";
      orderBtn.disabled = true;
      return;
    }
    orderBtn.disabled = false;
    cartItems.innerHTML = '';
    let total=0;
    cart.forEach((item,index)=>{
      total+=item.combo.price;
      const div=document.createElement('div');
      div.classList.add('cart-item');
      div.innerHTML=`
        <strong>${item.combo.name}</strong> - $${item.combo.price.toFixed(2)}
        <textarea class="cart-note-input" placeholder="Note for this item...">${item.note}</textarea>
        <button class="remove-btn">Remove</button>
      `;
      div.querySelector(".cart-note-input").addEventListener("input",(e)=>{ item.note=e.target.value; });
      div.querySelector(".remove-btn").addEventListener("click",()=>{ cart.splice(index,1); updateCart(); });
      cartItems.appendChild(div);
    });

    // Delivery options
    const deliveryDiv=document.createElement('div');
    renderDeliveryOptions(deliveryDiv);
    cartItems.appendChild(deliveryDiv);

    // Footer total
    const footer=document.createElement('div');
    footer.classList.add("cart-footer");
    footer.innerHTML=`<div class="cart-total">Total: $${total.toFixed(2)}</div>`;
    cartItems.appendChild(footer);
  }

  // --- Order confirm ---
  orderBtn.addEventListener('click', ()=>{
    let summary="Your order:\n";
    cart.forEach(item=>{
      summary+=`- ${item.combo.name} ($${item.combo.price})`;
      if(item.note.trim()!==""){ summary+=` [Note: ${item.note}]`; }
      summary+="\n";
    });

    const method=document.querySelector('input[name="service"]:checked').value;
    if(method==="dinein"){
      summary+=`\nService: Dine-in`;
    } else if(method==="pickup"){
      const phone=document.getElementById("pickup-phone").value;
      summary+=`\nService: Take Away\nPhone: ${phone} (Please call 30 minutes before pickup)`;
    } else {
      const phone=document.getElementById("delivery-phone").value;
      const address=document.getElementById("delivery-address").value;
      summary+=`\nService: Delivery\nPhone: ${phone}\nAddress: ${address}`;
    }

    alert(summary);
    cart.length=0;
    updateCart();
  });

  // --- Init ---
  renderMenu();

  // Auto add from Home link
  const urlParams = new URLSearchParams(window.location.search);
  const selectId = parseInt(urlParams.get("select"));
  if(selectId){
    const combo = combosData.find(c=>c.id===selectId);
    if(combo){ cart.push({combo,note:""}); updateCart(); }
  }
}
