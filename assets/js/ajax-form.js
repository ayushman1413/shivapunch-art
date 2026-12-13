$(function() {
  var form = $('#contact-form');
  var formMessages = $('.ajax-response');
  var loader = $('.shiva-form-loading');
  if (!form.length) return;
  var ts = Math.floor(Date.now()/1000);
  form.find('input[name="_ts"]').val(ts);
  form.find('input[name="_tok"]').val(btoa(ts+':spx:'+((ts*7+4219)%9973)));

  form.on('input', 'input[name="phone"]', function(){
    this.value = this.value.replace(/\D/g,'').slice(0,10);
  });

  form.on('submit', function(e) {
    e.preventDefault();
    var phone = form.find('input[name="phone"]')[0];
    if (phone && !/^\d{10}$/.test(phone.value)) {
      phone.setCustomValidity('Enter exactly 10 digits.');
      phone.reportValidity();
      phone.setCustomValidity('');
      return;
    }
    if (!form[0].checkValidity()) { form[0].reportValidity(); return; }

    loader.addClass('show').attr('aria-hidden','false');
    form.find('button[type="submit"]').prop('disabled', true).css('opacity','.7');
    formMessages.removeClass('success error').text('');

    $.ajax({
      type:'POST',
      url:form.attr('action'),
      data:form.serialize(),
      dataType:'json'
    }).done(function(res){
      if (res && res.ok) {
        window.location.href='thank-you.php';
        return;
      }
      throw new Error((res && res.message) || 'Unable to send enquiry.');
    }).fail(function(xhr){
      loader.removeClass('show').attr('aria-hidden','true');
      form.find('button[type="submit"]').prop('disabled', false).css('opacity','1');
      var msg='Oops! Your enquiry could not be sent. Please try again.';
      try {
        var parsed = JSON.parse(xhr.responseText || '{}');
        if (parsed.message) msg = parsed.message;
      } catch (e) {}
      formMessages.removeClass('success').addClass('error').text(msg);
    });
  });
});
